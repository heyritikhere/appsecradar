using System.ComponentModel.DataAnnotations;

namespace AppSecRadar.Server.Models;

public class HeadersAnalysisRequest
{
    [Required]
    public string Url { get; set; } = string.Empty;
    public bool IncludeAiAnalysis { get; set; } = true;
}

public class HeadersAnalysisResponse
{
    public string Url { get; set; } = string.Empty;
    public Dictionary<string, HeaderCheckResult> Headers { get; set; } = [];
    public int Score { get; set; }
    public string Grade { get; set; } = string.Empty;
    public string? AiAnalysis { get; set; }
    public List<SecurityFinding> Findings { get; set; } = [];
}

public class HeaderCheckResult
{
    public bool Present { get; set; }
    public string? Value { get; set; }
    public string Status { get; set; } = string.Empty; // Good | Warning | Missing | Misconfigured
    public string Recommendation { get; set; } = string.Empty;
}
