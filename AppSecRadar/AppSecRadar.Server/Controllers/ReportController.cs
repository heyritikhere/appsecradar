using Microsoft.AspNetCore.Mvc;
using AppSecRadar.Server.Models;
using AppSecRadar.Server.Services;

namespace AppSecRadar.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportController : ControllerBase
{
    private readonly IPdfReportService _pdfService;

    public ReportController(IPdfReportService pdfService) => _pdfService = pdfService;

    [HttpPost("generate")]
    public IActionResult Generate([FromBody] SecurityReport report)
    {
        try
        {
            report.ScannedAt = DateTime.UtcNow;
            var pdf = _pdfService.GenerateReport(report);
            var filename = $"appsec-report-{DateTime.UtcNow:yyyyMMdd-HHmmss}.pdf";
            return File(pdf, "application/pdf", filename);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
