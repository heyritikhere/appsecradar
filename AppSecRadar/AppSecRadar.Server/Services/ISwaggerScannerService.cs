using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public interface ISwaggerScannerService
{
    Task<SwaggerScanResponse> ScanAsync(SwaggerScanRequest request);
}
