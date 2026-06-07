namespace AppSecRadar.Server.Models;

public class SwaggerScanRequest
{
    public string? Url { get; set; }
    public string? JsonContent { get; set; }
    public bool IncludeAiAnalysis { get; set; } = true;
}

public class SwaggerScanResponse
{
    public string ApiTitle { get; set; } = string.Empty;
    public string ApiVersion { get; set; } = string.Empty;
    public int TotalEndpoints { get; set; }
    public int VulnerableEndpoints { get; set; }
    public List<EndpointFinding> EndpointFindings { get; set; } = [];
    public List<SecurityFinding> Findings { get; set; } = [];
    public string? AiAnalysis { get; set; }
}

public class EndpointFinding
{
    public string Method { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public List<string> Issues { get; set; } = [];
}
