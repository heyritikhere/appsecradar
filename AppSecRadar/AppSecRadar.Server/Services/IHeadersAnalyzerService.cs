using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public interface IHeadersAnalyzerService
{
    Task<HeadersAnalysisResponse> AnalyzeAsync(HeadersAnalysisRequest request);
}
