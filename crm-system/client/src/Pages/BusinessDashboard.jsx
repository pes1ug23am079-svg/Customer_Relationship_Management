"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "../theme/ThemeContext";
import * as forecastService from "../services/forecast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function BusinessDashboard() {
  const { theme } = useTheme();
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState("all"); // Date range filter

  useEffect(() => {
    loadForecast();
  }, [dateRange]);

  const loadForecast = async () => {
    try {
      setLoading(true);
      const res = await forecastService.getForecast();
      setForecast(res.data);
    } catch (err) {
      console.error("Failed to load forecast:", err);
      setError("Failed to load forecast data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getDateRangeText = () => {
    const options = {
      "7days": "Last 7 Days",
      "30days": "Last 30 Days",
      "90days": "Last Quarter",
      "6months": "Last 6 Months",
      ytd: "Year to Date",
      all: "All Time",
    };
    return options[dateRange] || "All Time";
  };

  const downloadPDF = async () => {
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Header
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.text("SALES PERFORMANCE REPORT", pageWidth / 2, 20, {
        align: "center",
      });

      pdf.setFontSize(12);
      pdf.setFont("helvetica", "normal");
      pdf.text("CRM System", pageWidth / 2, 28, { align: "center" });
      pdf.text(`Date Range: ${getDateRangeText()}`, pageWidth / 2, 35, {
        align: "center",
      });
      pdf.text(
        `Generated: ${new Date().toLocaleDateString()}`,
        pageWidth / 2,
        42,
        { align: "center" }
      );

      // Line separator
      pdf.setLineWidth(0.5);
      pdf.line(20, 45, pageWidth - 20, 45);

      // Executive Summary Box
      let yPos = 55;
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("EXECUTIVE SUMMARY", 20, yPos);

      yPos += 8;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.rect(20, yPos, pageWidth - 40, 35);

      yPos += 7;
      pdf.text(
        `Total Opportunities: ${
          forecast.totalOpportunities + forecast.wonDeals + forecast.lostDeals
        }`,
        25,
        yPos
      );
      yPos += 6;
      pdf.text(`Open Deals: ${forecast.totalOpportunities}`, 25, yPos);
      yPos += 6;
      pdf.text(`Won Deals: ${forecast.wonDeals}`, 25, yPos);
      yPos += 6;
      pdf.text(`Lost Deals: ${forecast.lostDeals}`, 25, yPos);
      yPos += 6;
      pdf.text(
        `Total Revenue: ${formatCurrency(forecast.actualRevenue)}`,
        25,
        yPos
      );
      yPos += 6;
      pdf.text(`Win Rate: ${forecast.winRate}%`, 25, yPos);

      // Key Metrics Section
      yPos += 15;
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("KEY METRICS", 20, yPos);

      // Metrics Grid (All 6 metrics)
      yPos += 8;
      const metrics = [
        {
          label: "Actual Revenue",
          value: formatCurrency(forecast.actualRevenue),
        },
        {
          label: "Revenue This Month",
          value: formatCurrency(forecast.revenueThisMonth),
        },
        {
          label: "Avg Days to Close",
          value: `${forecast.avgDaysToClose} days`,
        },
        {
          label: "Pipeline Value",
          value: formatCurrency(forecast.totalPipelineValue),
        },
        { label: "Win Rate", value: `${forecast.winRate}%` },
        {
          label: "Lost Deals Value",
          value: formatCurrency(forecast.lostValue),
        },
      ];

      const boxWidth = (pageWidth - 50) / 3;
      const boxHeight = 20;

      metrics.forEach((metric, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 20 + col * boxWidth;
        const y = yPos + row * (boxHeight + 5);

        pdf.setFillColor(240, 240, 240);
        pdf.rect(x, y, boxWidth - 5, boxHeight, "F");

        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.text(metric.label, x + boxWidth / 2 - 2.5, y + 6, {
          align: "center",
        });

        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.text(metric.value, x + boxWidth / 2 - 2.5, y + 14, {
          align: "center",
        });
      });

      // Capture Revenue Chart
      yPos += 60;
      const chartElement = document.getElementById("revenue-chart");
      if (chartElement) {
        const chartCanvas = await html2canvas(chartElement, {
          scale: 2,
          backgroundColor: "#ffffff",
        });
        const chartImg = chartCanvas.toDataURL("image/png");

        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.text("REVENUE TREND", 20, yPos);

        yPos += 5;
        const chartWidth = pageWidth - 40;
        const chartHeight = 50;
        pdf.addImage(chartImg, "PNG", 20, yPos, chartWidth, chartHeight);
        yPos += chartHeight + 10;
      }

      // Capture Pipeline Breakdown
      const pipelineElement = document.getElementById("pipeline-breakdown");
      if (pipelineElement) {
        const pipelineCanvas = await html2canvas(pipelineElement, {
          scale: 2,
          backgroundColor: "#ffffff",
        });
        const pipelineImg = pipelineCanvas.toDataURL("image/png");

        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.text("PIPELINE BREAKDOWN BY STAGE", 20, yPos);

        yPos += 5;
        const pipelineWidth = pageWidth - 40;
        const pipelineHeight = 60;
        pdf.addImage(
          pipelineImg,
          "PNG",
          20,
          yPos,
          pipelineWidth,
          pipelineHeight
        );
      }

      // Footer
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "italic");
      pdf.text(
        `Generated by CRM System | Page 1`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );

      // Save PDF
      const fileName = `Sales_Report_${
        new Date().toISOString().split("T")[0]
      }.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const card = {
    padding: theme.spacing.lg,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
  };

  const metricCard = {
    ...card,
    padding: theme.spacing.md,
    textAlign: "center",
  };

  if (loading) {
    return (
      <div style={{ padding: theme.spacing.lg, textAlign: "center" }}>
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: theme.spacing.lg, color: theme.colors.danger }}>
        {error}
      </div>
    );
  }

  return (
    <div
      style={{
        padding: theme.spacing.lg,
        maxWidth: 1400,
        margin: "0 auto",
        color: theme.colors.text,
      }}
    >
      {/* Header with Title and Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: theme.spacing.md,
        }}
      >
        <div>
          <h2
            style={{
              marginTop: 0,
              marginBottom: 4,
              fontSize: theme.typography.fontSizes.xl,
              fontWeight: 700,
              color: theme.colors.primary,
            }}
          >
            Business Dashboard
          </h2>
          <p style={{ color: theme.colors.subtleText, margin: 0 }}>
            Sales performance and revenue analytics
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: theme.spacing.sm,
            alignItems: "center",
          }}
        >
          {/* Date Range Filter */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={{
              padding: `${theme.spacing.sm}px ${theme.spacing.md}px`,
              borderRadius: theme.radii.medium,
              border: `1px solid ${theme.colors.border}`,
              background: theme.colors.surface,
              color: theme.colors.text,
              cursor: "pointer",
              fontSize: theme.typography.fontSizes.sm,
            }}
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last Quarter</option>
            <option value="6months">Last 6 Months</option>
            <option value="ytd">Year to Date</option>
            <option value="all">All Time</option>
          </select>

          <button
            onClick={loadForecast}
            style={{
              padding: `${theme.spacing.sm}px ${theme.spacing.md}px`,
              borderRadius: theme.radii.medium,
              border: "none",
              background: theme.colors.primary,
              color: theme.colors.surface,
              cursor: "pointer",
              fontWeight: 700,
              fontSize: theme.typography.fontSizes.sm,
            }}
            title="Refresh dashboard data"
          >
            Refresh
          </button>

          {/* Download PDF Button */}
          <button
            onClick={downloadPDF}
            style={{
              padding: `${theme.spacing.sm}px ${theme.spacing.lg}px`,
              borderRadius: theme.radii.medium,
              border: "none",
              background: "black",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: theme.typography.fontSizes.sm,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* Top 4 Key Metrics (Webpage View) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: theme.spacing.md,
          marginTop: theme.spacing.lg,
        }}
      >
        <div style={{ ...metricCard, background: "#27ae60", color: "#fff" }}>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              opacity: 0.9,
              marginBottom: theme.spacing.sm,
            }}
          >
            Actual Revenue
          </div>
          <div
            style={{
              fontSize: "2rem",
              fontWeight: 700,
            }}
          >
            {formatCurrency(forecast.actualRevenue)}
          </div>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              opacity: 0.9,
              marginTop: theme.spacing.xs,
            }}
          >
            {forecast.wonDeals} deals closed
          </div>
        </div>

        <div style={metricCard}>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              marginBottom: theme.spacing.sm,
            }}
          >
            Revenue This Month
          </div>
          <div
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "#27ae60",
            }}
          >
            {formatCurrency(forecast.revenueThisMonth)}
          </div>
        </div>

        <div style={metricCard}>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              marginBottom: theme.spacing.sm,
            }}
          >
            Avg Days to Close
          </div>
          <div
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: theme.colors.primary,
            }}
          >
            {forecast.avgDaysToClose}
          </div>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              marginTop: theme.spacing.xs,
            }}
          >
            days
          </div>
        </div>

        <div style={metricCard}>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              marginBottom: theme.spacing.sm,
            }}
          >
            Pipeline Value (Open)
          </div>
          <div
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: theme.colors.primary,
            }}
          >
            {formatCurrency(forecast.totalPipelineValue)}
          </div>
          <div
            style={{
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              marginTop: theme.spacing.xs,
            }}
          >
            {forecast.totalOpportunities} open deals
          </div>
        </div>
      </div>

      {/* Revenue Trend */}
      <div id="revenue-chart" style={{ ...card, marginTop: theme.spacing.lg }}>
        <h3 style={{ marginTop: 0, fontSize: theme.typography.fontSizes.lg }}>
          Revenue Trend (Last 6 Months)
        </h3>
        <div
          style={{
            marginTop: theme.spacing.md,
            display: "flex",
            alignItems: "flex-end",
            gap: "16px",
            height: "250px",
          }}
        >
          {forecast.monthlyRevenue.map((month, idx) => {
            const allRevenues = forecast.monthlyRevenue.map((m) => m.revenue);
            const maxRev = Math.max(...allRevenues, 1);
            const heightCalc =
              month.revenue > 0 ? (month.revenue / maxRev) * 100 : 0;

            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    marginBottom: "8px",
                  }}
                >
                  {month.revenue > 0 ? formatCurrency(month.revenue) : "$0"}
                </div>
                <div
                  style={{
                    width: "100%",
                    height: month.revenue > 0 ? `${heightCalc}%` : "10px",
                    backgroundColor: month.revenue > 0 ? "#27ae60" : "#cccccc",
                    borderRadius: "4px",
                  }}
                />
                <div
                  style={{
                    fontSize: "12px",
                    color: theme.colors.subtleText,
                    marginTop: "8px",
                  }}
                >
                  {month.month}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pipeline by Stage */}
      <div
        id="pipeline-breakdown"
        style={{ ...card, marginTop: theme.spacing.lg }}
      >
        <h3 style={{ marginTop: 0, fontSize: theme.typography.fontSizes.lg }}>
          Pipeline by Stage
        </h3>
        <div style={{ marginTop: theme.spacing.md }}>
          {Object.entries(forecast.byStage).map(([stage, data]) => {
            const stageNames = {
              new: "New",
              inProgress: "Background Check",
              escalated: "Assigned",
              resolved: "Converted",
            };

            const allOppsValue = Object.values(forecast.byStage).reduce(
              (sum, s) => sum + s.value,
              0
            );
            const percentage =
              allOppsValue > 0 ? (data.value / allOppsValue) * 100 : 0;

            return (
              <div
                key={stage}
                style={{
                  padding: theme.spacing.md,
                  marginBottom: theme.spacing.sm,
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: theme.radii.medium,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{stageNames[stage]}</div>
                    <div
                      style={{
                        color: theme.colors.subtleText,
                        fontSize: theme.typography.fontSizes.sm,
                      }}
                    >
                      {data.count} opportunities
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700 }}>
                      {formatCurrency(data.value)}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    marginTop: theme.spacing.sm,
                    height: 8,
                    background: theme.colors.border,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${percentage}%`,
                      background: theme.colors.primary,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={loadForecast}
        style={{
          marginTop: theme.spacing.lg,
          padding: `${theme.spacing.sm}px ${theme.spacing.lg}px`,
          borderRadius: theme.radii.medium,
          border: "none",
          background: theme.button.background,
          color: theme.button.color,
          cursor: "pointer",
          fontWeight: 700,
        }}
      >
        Refresh Dashboard
      </button>
    </div>
  );
}
