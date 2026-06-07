using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public class HeadersAnalyzerService : IHeadersAnalyzerService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<HeadersAnalyzerService> _logger;

    private static readonly Dictionary<string, (string severity, string recommendation)> HeaderRules = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Content-Security-Policy"] = ("High", "Add a strict CSP: Content-Security-Policy: default-src 'self'; script-src 'self'"),
        ["Strict-Transport-Security"] = ("High", "Add HSTS: Strict-Transport-Security: max-age=31536000; includeSubDomains"),
        ["X-Frame-Options"] = ("Medium", "Add X-Frame-Options: DENY or SAMEORIGIN to prevent clickjacking"),
        ["X-Content-Type-Options"] = ("Low", "Add X-Content-Type-Options: nosniff"),
        ["Referrer-Policy"] = ("Info", "Add Referrer-Policy: strict-origin-when-cross-origin"),
        ["Permissions-Policy"] = ("Info", "Add Permissions-Policy to restrict browser feature access"),
    };

    private static readonly Dictionary<string, int> SeverityPenalty = new()
    {
        ["Critical"] = 25, ["High"] = 20, ["Medium"] = 10, ["Low"] = 5, ["Info"] = 2
    };

    public HeadersAnalyzerService(IHttpClientFactory httpClientFactory, ILogger<HeadersAnalyzerService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public async Task<HeadersAnalysisResponse> AnalyzeAsync(HeadersAnalysisRequest request)
    {
        var response = new HeadersAnalysisResponse { Url = request.Url };
        var findings = new List<SecurityFinding>();

        Dictionary<string, string?> responseHeaders = [];
        try
        {
            var client = _httpClientFactory.CreateClient("HeadersCheck");
            var httpResponse = await client.SendAsync(new HttpRequestMessage(HttpMethod.Head, request.Url));
            responseHeaders = httpResponse.Headers
                .Concat(httpResponse.Content.Headers)
                .ToDictionary(h => h.Key, h => h.Value.FirstOrDefault(), StringComparer.OrdinalIgnoreCase);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "HEAD failed for {Url}, trying GET", request.Url);
            try
            {
                var client = _httpClientFactory.CreateClient("HeadersCheck");
                var httpResponse = await client.GetAsync(request.Url);
                responseHeaders = httpResponse.Headers
                    .Concat(httpResponse.Content.Headers)
                    .ToDictionary(h => h.Key, h => h.Value.FirstOrDefault(), StringComparer.OrdinalIgnoreCase);
            }
            catch (Exception ex2)
            {
                _logger.LogError(ex2, "GET also failed for {Url}", request.Url);
            }
        }

        var headerResults = new Dictionary<string, HeaderCheckResult>();
        int score = 100;
        int findingIndex = 1;

        foreach (var (headerName, (severity, recommendation)) in HeaderRules)
        {
            responseHeaders.TryGetValue(headerName, out var value);
            var present = value != null;

            string status;
            if (!present)
            {
                status = "Missing";
                score -= SeverityPenalty.GetValueOrDefault(severity, 0);
                findings.Add(new SecurityFinding
                {
                    Id = $"HDR-{findingIndex:D3}",
                    Title = $"Missing security header: {headerName}",
                    Severity = severity,
                    Description = $"The response does not include the {headerName} header.",
                    Remediation = recommendation,
                    OwaspCategory = "A05:2021 – Security Misconfiguration"
                });
                findingIndex++;
            }
            else
            {
                status = "Good";
                if (headerName == "Strict-Transport-Security" && value != null &&
                    !value.Contains("max-age", StringComparison.OrdinalIgnoreCase))
                {
                    status = "Misconfigured";
                    score -= 10;
                }
            }

            headerResults[headerName] = new HeaderCheckResult
            {
                Present = present,
                Value = value,
                Status = status,
                Recommendation = present ? "Header is present." : recommendation
            };
        }

        score = Math.Max(0, score);
        response.Headers = headerResults;
        response.Score = score;
        response.Grade = score switch
        {
            >= 95 => "A+",
            >= 85 => "A",
            >= 70 => "B",
            >= 50 => "C",
            >= 30 => "D",
            _ => "F"
        };
        response.Findings = findings;

        return response;
    }
}
