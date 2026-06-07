using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public interface IPdfReportService
{
    byte[] GenerateReport(SecurityReport report);
}
