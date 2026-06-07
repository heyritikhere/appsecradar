namespace AppSecRadar.Server.Models;

public class SecurityFinding
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Severity { get; set; } = string.Empty; // Critical | High | Medium | Low | Info
    public string Description { get; set; } = string.Empty;
    public string Remediation { get; set; } = string.Empty;
    public string OwaspCategory { get; set; } = string.Empty;
    public bool Present { get; set; } = true;
}
