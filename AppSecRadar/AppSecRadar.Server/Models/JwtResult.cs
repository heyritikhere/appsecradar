using System.ComponentModel.DataAnnotations;

namespace AppSecRadar.Server.Models;

public class JwtAnalysisRequest
{
    [Required]
    public string Token { get; set; } = string.Empty;
    public bool IncludeAiAnalysis { get; set; } = true;
}

public class JwtAnalysisResponse
{
    public JwtTokenHeader Header { get; set; } = new();
    public Dictionary<string, object> Claims { get; set; } = [];
    public bool IsExpired { get; set; }
    public string? ExpiresIn { get; set; }
    public List<SecurityFinding> Findings { get; set; } = [];
    public string? AiAnalysis { get; set; }
}

public class JwtTokenHeader
{
    public string Algorithm { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string? KeyId { get; set; }
}
