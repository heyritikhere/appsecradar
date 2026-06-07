using Microsoft.AspNetCore.Mvc;
using AppSecRadar.Server.Models;
using AppSecRadar.Server.Services;

namespace AppSecRadar.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JwtController : ControllerBase
{
    private readonly IJwtAnalyzerService _service;

    public JwtController(IJwtAnalyzerService service) => _service = service;

    [HttpPost("analyze")]
    public IActionResult Analyze([FromBody] JwtAnalysisRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var result = _service.Analyze(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
