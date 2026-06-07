namespace AppSecRadar.Server.Models;

public class SecurityReport
{
    public string ScanType { get; set; } = string.Empty; // "headers" | "jwt" | "swagger"
    public DateTime ScannedAt { get; set; } = DateTime.UtcNow;
    public string Target { get; set; } = string.Empty;
    public List<SecurityFinding> Findings { get; set; } = [];
    public string? AiAnalysis { get; set; }
    public string OverallRisk { get; set; } = "Unknown";
}
