"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "../theme/ThemeContext";
import * as forecastService from "../services/forecast";

export default function BusinessDashboard() {
  const { theme } = useTheme();
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadForecast();
  }, []);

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
      <h2
        style={{
          marginTop: 0,
          fontSize: theme.typography.fontSizes.xl,
          fontWeight: 700,
          color: theme.colors.primary,
        }}
      >
        Business Dashboard
      </h2>
      <p style={{ color: theme.colors.subtleText, marginTop: -8 }}>
        Sales performance and revenue analytics
      </p>

      {/* Top 4 Key Metrics */}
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
      <div style={{ ...card, marginTop: theme.spacing.lg }}>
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
      <div style={{ ...card, marginTop: theme.spacing.lg }}>
        <h3 style={{ marginTop: 0, fontSize: theme.typography.fontSizes.lg }}>
          Pipeline by Stage
        </h3>
        <div style={{ marginTop: theme.spacing.md }}>
          {Object.entries(forecast.byStage).map(([stage, data]) => {
            const stageNames = {
              new: "New",
              inProgress: "In Progress",
              escalated: "Escalated",
              resolved: "Resolved",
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
