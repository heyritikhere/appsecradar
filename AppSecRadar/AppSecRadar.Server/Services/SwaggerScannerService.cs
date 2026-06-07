using System.Text.Json;
using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public class SwaggerScannerService : ISwaggerScannerService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<SwaggerScannerService> _logger;

    private static readonly HashSet<string> SensitiveParamNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "password", "passwd", "secret", "token", "api_key", "apikey", "key", "auth", "credential"
    };

    private static readonly HashSet<string> SensitivePaths = new(StringComparer.OrdinalIgnoreCase)
    {
        "/admin", "/internal", "/debug", "/management", "/actuator", "/health/details"
    };

    public SwaggerScannerService(IHttpClientFactory httpClientFactory, ILogger<SwaggerScannerService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public async Task<SwaggerScanResponse> ScanAsync(SwaggerScanRequest request)
    {
        string json;

        if (!string.IsNullOrWhiteSpace(request.JsonContent))
        {
            json = request.JsonContent;
        }
        else if (!string.IsNullOrWhiteSpace(request.Url))
        {
            try
            {
                var client = _httpClientFactory.CreateClient("SwaggerFetch");
                json = await client.GetStringAsync(request.Url);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to fetch Swagger JSON from {Url}", request.Url);
                throw new InvalidOperationException($"Could not fetch Swagger JSON from URL: {ex.Message}");
            }
        }
        else
        {
            throw new InvalidOperationException("Either Url or JsonContent must be provided.");
        }

        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;

        var response = new SwaggerScanResponse();
        var findings = new List<SecurityFinding>();
        var endpointFindings = new List<EndpointFinding>();
        int findingIndex = 1;

        if (root.TryGetProperty("info", out var info))
        {
            response.ApiTitle = info.TryGetProperty("title", out var t) ? t.GetString() ?? "" : "";
            response.ApiVersion = info.TryGetProperty("version", out var v) ? v.GetString() ?? "" : "";
        }

        if (root.TryGetProperty("servers", out var servers))
        {
            foreach (var server in servers.EnumerateArray())
            {
                if (server.TryGetProperty("url", out var url))
                {
                    var urlStr = url.GetString() ?? "";
                    if (urlStr.StartsWith("http://", StringComparison.OrdinalIgnoreCase) && !urlStr.Contains("localhost"))
                    {
                        findings.Add(new SecurityFinding
                        {
                            Id = $"SWG-{findingIndex++:D3}",
                            Title = "API served over HTTP (not HTTPS)",
                            Severity = "High",
                            Description = $"Server URL '{urlStr}' uses HTTP. All traffic is transmitted in plaintext.",
                            Remediation = "Enforce HTTPS on all API endpoints. Redirect HTTP to HTTPS.",
                            OwaspCategory = "A02:2021 – Cryptographic Failures"
                        });
                    }
                }
            }
        }

        bool hasGlobalSecurity = root.TryGetProperty("security", out var globalSecurity) &&
                                  globalSecurity.ValueKind == JsonValueKind.Array &&
                                  globalSecurity.GetArrayLength() > 0;

        if (root.TryGetProperty("paths", out var paths))
        {
            response.TotalEndpoints = 0;
            var vulnerablePathSet = new HashSet<string>();

            foreach (var path in paths.EnumerateObject())
            {
                var pathStr = path.Name;

                foreach (var operation in path.Value.EnumerateObject())
                {
                    var method = operation.Name.ToUpperInvariant();
                    if (method is not ("GET" or "POST" or "PUT" or "DELETE" or "PATCH" or "HEAD" or "OPTIONS"))
                        continue;

                    response.TotalEndpoints++;
                    var endpointIssues = new List<string>();

                    bool hasOperationSecurity = operation.Value.TryGetProperty("security", out var opSecurity) &&
                                                opSecurity.ValueKind == JsonValueKind.Array &&
                                                opSecurity.GetArrayLength() > 0;

                    bool isSecured = hasGlobalSecurity || hasOperationSecurity;

                    if (hasGlobalSecurity && operation.Value.TryGetProperty("security", out var secOverride) &&
                        secOverride.ValueKind == JsonValueKind.Array && secOverride.GetArrayLength() == 0)
                    {
                        isSecured = false;
                    }

                    if (!isSecured)
                    {
                        var sev = method is "DELETE" or "PUT" or "PATCH" ? "Critical" : "High";
                        endpointIssues.Add("No authentication required");
                        findings.Add(new SecurityFinding
                        {
                            Id = $"SWG-{findingIndex++:D3}",
                            Title = $"Unauthenticated {method} {pathStr}",
                            Severity = sev,
                            Description = $"{method} {pathStr} has no security scheme. Anyone can call this endpoint.",
                            Remediation = "Add security requirement to this operation (e.g., Bearer token, OAuth2 scope).",
                            OwaspCategory = "A01:2021 – Broken Access Control"
                        });
                        vulnerablePathSet.Add(pathStr);
                    }

                    if (operation.Value.TryGetProperty("parameters", out var parameters))
                    {
                        foreach (var param in parameters.EnumerateArray())
                        {
                            var paramIn = param.TryGetProperty("in", out var inProp) ? inProp.GetString() : "";
                            var paramName = param.TryGetProperty("name", out var nameProp) ? nameProp.GetString() ?? "" : "";

                            if (paramIn == "query" && SensitiveParamNames.Contains(paramName))
                            {
                                endpointIssues.Add($"Sensitive param '{paramName}' in query string");
                                findings.Add(new SecurityFinding
                                {
                                    Id = $"SWG-{findingIndex++:D3}",
                                    Title = $"Sensitive parameter '{paramName}' in query string",
                                    Severity = "High",
                                    Description = $"Parameter '{paramName}' in {method} {pathStr} is passed via query string, visible in server logs and browser history.",
                                    Remediation = "Move sensitive parameters to request body or use Authorization header.",
                                    OwaspCategory = "A02:2021 – Cryptographic Failures"
                                });
                                vulnerablePathSet.Add(pathStr);
                            }
                        }
                    }

                    foreach (var sensitivePath in SensitivePaths)
                    {
                        if (pathStr.StartsWith(sensitivePath, StringComparison.OrdinalIgnoreCase) && !isSecured)
                        {
                            endpointIssues.Add($"Sensitive path exposed without auth");
                            findings.Add(new SecurityFinding
                            {
                                Id = $"SWG-{findingIndex++:D3}",
                                Title = $"Sensitive path exposed: {pathStr}",
                                Severity = "High",
                                Description = $"Endpoint {pathStr} appears to be an admin/internal path but has no authentication.",
                                Remediation = "Restrict access to admin/internal endpoints. Require elevated authentication.",
                                OwaspCategory = "A05:2021 – Security Misconfiguration"
                            });
                            vulnerablePathSet.Add(pathStr);
                            break;
                        }
                    }

                    if (endpointIssues.Count > 0)
                    {
                        endpointFindings.Add(new EndpointFinding
                        {
                            Method = method,
                            Path = pathStr,
                            Issues = endpointIssues
                        });
                    }
                }
            }

            response.VulnerableEndpoints = vulnerablePathSet.Count;
        }

        response.Findings = findings;
        response.EndpointFindings = endpointFindings;
        return response;
    }
}
