using AppSecRadar.Server.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

var allowedOrigins = builder.Configuration["AllowedOrigins"]?.Split(",") ?? ["http://localhost:5173"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddHttpClient("HeadersCheck", c =>
{
    c.Timeout = TimeSpan.FromSeconds(15);
    c.DefaultRequestHeaders.Add("User-Agent", "AppSecRadar/1.0");
});
builder.Services.AddHttpClient("SwaggerFetch", c =>
{
    c.Timeout = TimeSpan.FromSeconds(30);
    c.DefaultRequestHeaders.Add("Accept", "application/json");
});

builder.Services.AddScoped<IJwtAnalyzerService, JwtAnalyzerService>();
builder.Services.AddScoped<IHeadersAnalyzerService, HeadersAnalyzerService>();
builder.Services.AddScoped<ISwaggerScannerService, SwaggerScannerService>();
builder.Services.AddScoped<IPdfReportService, PdfReportService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseHttpsRedirection();
app.MapControllers();

app.Run();
