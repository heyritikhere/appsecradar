using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public interface IJwtAnalyzerService
{
    JwtAnalysisResponse Analyze(JwtAnalysisRequest request);
}
