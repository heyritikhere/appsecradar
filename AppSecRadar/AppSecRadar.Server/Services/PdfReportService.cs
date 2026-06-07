using iTextSharp.text;
using iTextSharp.text.pdf;
using AppSecRadar.Server.Models;

namespace AppSecRadar.Server.Services;

public class PdfReportService : IPdfReportService
{
    private static readonly Dictionary<string, BaseColor> SeverityColors = new()
    {
        ["Critical"] = new BaseColor(220, 38, 38),
        ["High"]     = new BaseColor(234, 88, 12),
        ["Medium"]   = new BaseColor(202, 138, 4),
        ["Low"]      = new BaseColor(37, 99, 235),
        ["Info"]     = new BaseColor(107, 114, 128),
    };

    private static readonly Font TitleFont  = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 24, BaseColor.Black);
    private static readonly Font HeaderFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.Black);
    private static readonly Font SubFont    = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 11, BaseColor.Black);
    private static readonly Font BodyFont   = FontFactory.GetFont(FontFactory.HELVETICA, 10, BaseColor.Black);
    private static readonly Font SmallFont  = FontFactory.GetFont(FontFactory.HELVETICA, 9, BaseColor.Gray);

    private static readonly Paragraph Spacer = new(" ");

    public byte[] GenerateReport(SecurityReport report)
    {
        using var ms = new MemoryStream();
        var doc = new Document(PageSize.A4, 40, 40, 60, 40);
        PdfWriter.GetInstance(doc, ms);
        doc.Open();

        AddCoverPage(doc, report);
        doc.NewPage();
        AddSummaryTable(doc, report);

        if (report.Findings.Count > 0)
        {
            doc.NewPage();
            AddFindingsSection(doc, report);
        }

        if (!string.IsNullOrEmpty(report.AiAnalysis))
        {
            doc.NewPage();
            AddAiAnalysisSection(doc, report.AiAnalysis);
        }

        doc.Close();
        return ms.ToArray();
    }

    private static void AddCoverPage(Document doc, SecurityReport report)
    {
        doc.Add(new Paragraph(" "));
        doc.Add(new Paragraph(" "));
        doc.Add(new Paragraph(" "));

        var title = new Paragraph("AppSec Radar", TitleFont) { Alignment = Element.ALIGN_CENTER };
        doc.Add(title);

        var subtitle = new Paragraph("Security Analysis Report", FontFactory.GetFont(FontFactory.HELVETICA, 16, BaseColor.Gray))
        {
            Alignment = Element.ALIGN_CENTER
        };
        doc.Add(subtitle);
        doc.Add(new Paragraph(" "));

        var separator = new Paragraph(new string('─', 60)) { Alignment = Element.ALIGN_CENTER };
        doc.Add(separator);
        doc.Add(new Paragraph(" "));

        AddLabelValue(doc, "Scan Type", report.ScanType.ToUpperInvariant());
        AddLabelValue(doc, "Target", report.Target);
        AddLabelValue(doc, "Scanned At", report.ScannedAt.ToString("yyyy-MM-dd HH:mm:ss UTC"));
        AddLabelValue(doc, "Total Findings", report.Findings.Count.ToString());

        doc.Add(new Paragraph(" "));

        var riskColor = SeverityColors.GetValueOrDefault(report.OverallRisk, BaseColor.Gray);
        var riskText = new Paragraph($"Overall Risk: {report.OverallRisk}",
            FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 16, riskColor))
        {
            Alignment = Element.ALIGN_CENTER
        };
        doc.Add(riskText);
    }

    private static void AddSummaryTable(Document doc, SecurityReport report)
    {
        doc.Add(new Paragraph("Executive Summary", HeaderFont));
        doc.Add(new Paragraph(" "));

        var severityGroups = new[] { "Critical", "High", "Medium", "Low", "Info" };
        var table = new PdfPTable(2) { WidthPercentage = 60 };
        table.SetWidths([60f, 40f]);

        AddTableHeader(table, "Severity");
        AddTableHeader(table, "Count");

        foreach (var sev in severityGroups)
        {
            var count = report.Findings.Count(f => f.Severity == sev);
            var color = SeverityColors.GetValueOrDefault(sev, BaseColor.Gray);
            var cell = new PdfPCell(new Phrase(sev, FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 10, color)))
            {
                Padding = 6, BorderColor = new BaseColor(200, 200, 200)
            };
            table.AddCell(cell);
            table.AddCell(new PdfPCell(new Phrase(count.ToString(), BodyFont))
            {
                Padding = 6, HorizontalAlignment = Element.ALIGN_CENTER, BorderColor = new BaseColor(200, 200, 200)
            });
        }

        doc.Add(table);
    }

    private static void AddFindingsSection(Document doc, SecurityReport report)
    {
        doc.Add(new Paragraph("Security Findings", HeaderFont));
        doc.Add(new Paragraph(" "));

        foreach (var finding in report.Findings.OrderByDescending(f => SeverityOrder(f.Severity)))
        {
            var color = SeverityColors.GetValueOrDefault(finding.Severity, BaseColor.Gray);

            var severityChunk = new Chunk($"[{finding.Severity}]  ", FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 10, color));
            var titleChunk = new Chunk(finding.Title, SubFont);
            var header = new Paragraph();
            header.Add(severityChunk);
            header.Add(titleChunk);
            doc.Add(header);

            if (!string.IsNullOrEmpty(finding.OwaspCategory))
                doc.Add(new Paragraph($"OWASP: {finding.OwaspCategory}", SmallFont));

            doc.Add(new Paragraph(finding.Description, BodyFont) { IndentationLeft = 12 });

            if (!string.IsNullOrEmpty(finding.Remediation))
            {
                doc.Add(new Paragraph($"Fix: {finding.Remediation}",
                    FontFactory.GetFont(FontFactory.HELVETICA, 9, new BaseColor(22, 101, 52)))
                {
                    IndentationLeft = 12
                });
            }

            doc.Add(new Paragraph(" "));
        }
    }

    private static void AddAiAnalysisSection(Document doc, string aiAnalysis)
    {
        doc.Add(new Paragraph("AI-Powered Analysis", HeaderFont));
        doc.Add(new Paragraph(" "));
        doc.Add(new Paragraph("The following analysis was generated by Claude AI:", SmallFont));
        doc.Add(new Paragraph(" "));

        try
        {
            using var jsonDoc = System.Text.Json.JsonDocument.Parse(aiAnalysis);
            var root = jsonDoc.RootElement;

            if (root.TryGetProperty("summary", out var summary))
            {
                doc.Add(new Paragraph("Summary", SubFont));
                doc.Add(new Paragraph(summary.GetString() ?? "", BodyFont));
                doc.Add(new Paragraph(" "));
            }

            if (root.TryGetProperty("businessImpact", out var impact))
            {
                doc.Add(new Paragraph("Business Impact", SubFont));
                doc.Add(new Paragraph(impact.GetString() ?? "", BodyFont));
                doc.Add(new Paragraph(" "));
            }

            if (root.TryGetProperty("remediationSteps", out var steps) && steps.ValueKind == System.Text.Json.JsonValueKind.Array)
            {
                doc.Add(new Paragraph("Remediation Steps", SubFont));
                var i = 1;
                foreach (var step in steps.EnumerateArray())
                {
                    doc.Add(new Paragraph($"{i++}. {step.GetString()}", BodyFont));
                }
            }
        }
        catch
        {
            doc.Add(new Paragraph(aiAnalysis, BodyFont));
        }
    }

    private static void AddLabelValue(Document doc, string label, string value)
    {
        var p = new Paragraph();
        p.Add(new Chunk($"{label}: ", FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.Black)));
        p.Add(new Chunk(value, BodyFont));
        doc.Add(p);
    }

    private static void AddTableHeader(PdfPTable table, string text)
    {
        var cell = new PdfPCell(new Phrase(text, FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.White)))
        {
            BackgroundColor = new BaseColor(30, 41, 59),
            Padding = 8,
            BorderColor = new BaseColor(200, 200, 200)
        };
        table.AddCell(cell);
    }

    private static int SeverityOrder(string severity) => severity switch
    {
        "Critical" => 5, "High" => 4, "Medium" => 3, "Low" => 2, "Info" => 1, _ => 0
    };
}
