using System.IdentityModel.Tokens.Jwt;
using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public class JwtAnalyzerService : IJwtAnalyzerService
{
    private static readonly HashSet<string> PiiClaimNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "email", "ssn", "password", "secret", "phone", "address", "creditcard", "dob", "birthdate"
    };

    private static readonly HashSet<string> WeakAlgorithms = new(StringComparer.OrdinalIgnoreCase)
    {
        "none", "hs256", "hs384", "hs512"
    };

    public JwtAnalysisResponse Analyze(JwtAnalysisRequest request)
    {
        var handler = new JwtSecurityTokenHandler();
        var response = new JwtAnalysisResponse();
        var findings = new List<SecurityFinding>();

        JwtSecurityToken? token = null;
        try
        {
            token = handler.ReadJwtToken(request.Token);
        }
        catch (Exception)
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-000",
                Title = "Invalid JWT format",
                Severity = "Critical",
                Description = "The provided token is not a valid JWT.",
                Remediation = "Ensure the token follows the header.payload.signature format.",
                OwaspCategory = "A02:2021 – Cryptographic Failures"
            });
            response.Findings = findings;
            return response;
        }

        // Header info
        var alg = token.Header.Alg ?? "unknown";
        response.Header = new JwtTokenHeader
        {
            Algorithm = alg,
            Type = token.Header.Typ ?? "JWT",
            KeyId = token.Header.Kid
        };

        // Claims
        response.Claims = token.Claims
            .GroupBy(c => c.Type)
            .ToDictionary(g => g.Key, g => (object)(g.Count() == 1 ? g.First().Value : g.Select(c => c.Value).ToArray()));

        // Algorithm check
        if (string.Equals(alg, "none", StringComparison.OrdinalIgnoreCase))
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-001",
                Title = "Algorithm=none (unsigned token)",
                Severity = "Critical",
                Description = "The JWT uses 'none' algorithm, meaning it has no signature. Any attacker can forge tokens.",
                Remediation = "Use asymmetric algorithms such as RS256 or ES256. Never accept 'none' algorithm tokens.",
                OwaspCategory = "A02:2021 – Cryptographic Failures"
            });
        }
        else if (WeakAlgorithms.Contains(alg))
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-002",
                Title = $"Weak symmetric algorithm ({alg.ToUpper()})",
                Severity = "Medium",
                Description = $"{alg.ToUpper()} uses a shared secret. If the secret is leaked, all tokens can be forged.",
                Remediation = "Switch to RS256 or ES256 which use asymmetric key pairs.",
                OwaspCategory = "A02:2021 – Cryptographic Failures"
            });
        }

        // Expiry check
        var expClaim = token.Claims.FirstOrDefault(c => c.Type == "exp");
        if (expClaim == null)
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-003",
                Title = "Missing expiration claim (exp)",
                Severity = "High",
                Description = "Token has no expiration. It remains valid indefinitely, increasing the window for token theft attacks.",
                Remediation = "Always include 'exp' claim. Recommended max lifetime: 1 hour for access tokens.",
                OwaspCategory = "A07:2021 – Identification and Authentication Failures"
            });
        }
        else if (long.TryParse(expClaim.Value, out var expUnix))
        {
            var expiry = DateTimeOffset.FromUnixTimeSeconds(expUnix).UtcDateTime;
            var now = DateTime.UtcNow;
            response.IsExpired = expiry < now;

            if (response.IsExpired)
            {
                findings.Add(new SecurityFinding
                {
                    Id = "JWT-004",
                    Title = "Token is expired",
                    Severity = "High",
                    Description = $"Token expired at {expiry:u}. Accepting expired tokens allows use of stolen/old tokens.",
                    Remediation = "Validate the 'exp' claim on every request and reject expired tokens.",
                    OwaspCategory = "A07:2021 – Identification and Authentication Failures"
                });
            }
            else
            {
                var timeLeft = expiry - now;
                response.ExpiresIn = timeLeft.TotalMinutes < 60
                    ? $"{(int)timeLeft.TotalMinutes} minutes"
                    : $"{(int)timeLeft.TotalHours} hours";

                if (timeLeft.TotalDays > 30)
                {
                    findings.Add(new SecurityFinding
                    {
                        Id = "JWT-005",
                        Title = "Excessively long token lifetime",
                        Severity = "Medium",
                        Description = $"Token is valid for {(int)timeLeft.TotalDays} more days. Long-lived tokens increase blast radius if stolen.",
                        Remediation = "Use short-lived access tokens (≤1 hour) with refresh token rotation.",
                        OwaspCategory = "A07:2021 – Identification and Authentication Failures"
                    });
                }
            }
        }

        // Missing iss/aud
        if (!token.Claims.Any(c => c.Type == "iss"))
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-006",
                Title = "Missing issuer claim (iss)",
                Severity = "Medium",
                Description = "Without an issuer, tokens from different services cannot be distinguished.",
                Remediation = "Include 'iss' claim set to your authorization server URL.",
                OwaspCategory = "A07:2021 – Identification and Authentication Failures"
            });
        }

        if (!token.Claims.Any(c => c.Type == "aud"))
        {
            findings.Add(new SecurityFinding
            {
                Id = "JWT-007",
                Title = "Missing audience claim (aud)",
                Severity = "Medium",
                Description = "Without audience validation, a token issued for service A can be replayed against service B.",
                Remediation = "Include 'aud' claim and validate it on every service that accepts tokens.",
                OwaspCategory = "A07:2021 – Identification and Authentication Failures"
            });
        }

        // PII in claims
        foreach (var claim in token.Claims)
        {
            if (PiiClaimNames.Contains(claim.Type))
            {
                findings.Add(new SecurityFinding
                {
                    Id = $"JWT-PII-{claim.Type}",
                    Title = $"PII found in claim: '{claim.Type}'",
                    Severity = "High",
                    Description = $"The claim '{claim.Type}' may contain personally identifiable information. JWTs are only base64-encoded, not encrypted.",
                    Remediation = "Remove PII from JWT payload. Store sensitive data server-side and reference by opaque identifier.",
                    OwaspCategory = "A02:2021 – Cryptographic Failures"
                });
            }
        }

        response.Findings = findings;
        return response;
    }
}
