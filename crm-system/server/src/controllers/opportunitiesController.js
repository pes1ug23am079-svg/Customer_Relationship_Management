const Opportunity = require("../models/opportunity");

// GET /api/opportunities
exports.getAll = async (req, res) => {
  try {
    const opportunities = await Opportunity.find().sort({ stage: 1, order: 1 });
    res.json({ data: opportunities });
  } catch (err) {
    console.error("getAll opportunities error:", err);
    res.status(500).json({ error: "Failed to fetch opportunities" });
  }
};

// GET /api/opportunities/:id
exports.getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }
    res.json({ data: opportunity });
  } catch (err) {
    console.error("getOne opportunity error:", err);
    res.status(500).json({ error: "Failed to fetch opportunity" });
  }
};

// POST /api/opportunities
exports.create = async (req, res) => {
  try {
    const opportunity = new Opportunity(req.body);
    await opportunity.save();
    res.status(201).json({ data: opportunity });
  } catch (err) {
    console.error("create opportunity error:", err);
    res.status(500).json({ error: "Failed to create opportunity" });
  }
};

// PUT /api/opportunities/:id
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const opportunity = await Opportunity.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }
    res.json({ data: opportunity });
  } catch (err) {
    console.error("update opportunity error:", err);
    res.status(500).json({ error: "Failed to update opportunity" });
  }
};

// PUT /api/opportunities/:id/stage
exports.updateStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { stage, order } = req.body;

    if (!stage) {
      return res.status(400).json({ error: "Missing required field: stage" });
    }

    const Opportunity = require("../models/opportunity");

    // Use find + save to trigger pre-save hook
    const opportunity = await Opportunity.findById(id);

    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    // Update fields
    opportunity.stage = stage;
    opportunity.order = order || 0;

    // If moving TO resolved -> mark as won
    if (stage === "resolved" && opportunity.status === "open") {
      opportunity.status = "won";
      opportunity.closeDate = new Date();
      opportunity.probability = 100;
    }

    // If moving OUT OF resolved -> mark back as open
    if (stage !== "resolved" && opportunity.status === "won") {
      opportunity.status = "open";
      opportunity.closeDate = null;
      opportunity.probability =
        stage === "new" ? 10 : stage === "inProgress" ? 40 : 60;
    }

    // Save (this triggers pre-save hook)
    await opportunity.save();

    res.json({ data: opportunity });
  } catch (err) {
    console.error("updateStage opportunity error:", err);
    res.status(500).json({ error: "Failed to update opportunity stage" });
  }
};

// DELETE /api/opportunities/:id
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const opportunity = await Opportunity.findByIdAndDelete(id);
    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    // After deleting an opportunity, unmark any linked lead as converted
    try {
      const Lead = require("../models/lead");
      await Lead.updateMany(
        { opportunityId: id },
        { $set: { converted: false, convertedAt: null }, $unset: { opportunityId: 1 } }
      );
    } catch (backlinkErr) {
      console.error("Failed to reset linked lead after opportunity delete:", backlinkErr);
      // proceed without failing the main deletion
    }
    res.json({ data: opportunity });
  } catch (err) {
    console.error("remove opportunity error:", err);
    res.status(500).json({ error: "Failed to delete opportunity" });
  }
};

// GET /api/opportunities/forecast
exports.getForecast = async (req, res) => {
  try {
    const opportunities = await Opportunity.find();

    // Separate open vs closed opportunities
    const openOpps = opportunities.filter((opp) => opp.status === "open");
    const wonOpps = opportunities.filter((opp) => opp.status === "won");
    const lostOpps = opportunities.filter((opp) => opp.status === "lost");
    const closedOpps = [...wonOpps, ...lostOpps];

    // Calculate total pipeline value (open deals only)
    const totalPipelineValue = openOpps.reduce(
      (sum, opp) => sum + (opp.value || 0),
      0
    );

    // Calculate weighted forecast (open deals only)
    const weightedForecast = openOpps.reduce((sum, opp) => {
      return sum + (opp.value || 0) * ((opp.probability || 0) / 100);
    }, 0);

    // Calculate actual revenue (won deals)
    const actualRevenue = wonOpps.reduce(
      (sum, opp) => sum + (opp.value || 0),
      0
    );
    const lostValue = lostOpps.reduce((sum, opp) => sum + (opp.value || 0), 0);

    // Calculate win rate
    const totalClosed = closedOpps.length;
    const winRate = totalClosed > 0 ? (wonOpps.length / totalClosed) * 100 : 0;

    // Group ALL deals by stage (including won/lost)
    const byStage = {
      new: { count: 0, value: 0, weighted: 0 },
      inProgress: { count: 0, value: 0, weighted: 0 },
      escalated: { count: 0, value: 0, weighted: 0 },
      resolved: { count: 0, value: 0, weighted: 0 },
    };

    opportunities.forEach((opp) => {
      if (byStage[opp.stage]) {
        byStage[opp.stage].count += 1;
        byStage[opp.stage].value += opp.value || 0;
        byStage[opp.stage].weighted +=
          (opp.value || 0) * ((opp.probability || 0) / 100);
      }
    });

    // Calculate average deal size (all opportunities)
    const totalOpportunities = opportunities.length;
    const averageDealSize =
      totalOpportunities > 0
        ? opportunities.reduce((sum, opp) => sum + (opp.value || 0), 0) /
          totalOpportunities
        : 0;

    // Calculate average days to close (won deals only)
    let avgDaysToClose = 0;
    if (wonOpps.length > 0) {
      const totalDays = wonOpps.reduce((sum, opp) => {
        if (opp.closeDate && opp.createdAt) {
          const days = Math.floor(
            (new Date(opp.closeDate) - new Date(opp.createdAt)) /
              (1000 * 60 * 60 * 24)
          );
          return sum + days;
        }
        return sum;
      }, 0);
      avgDaysToClose = Math.round(totalDays / wonOpps.length);
    }

    // Calculate revenue closed this month (won deals)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const revenueThisMonth = wonOpps
      .filter((opp) => {
        if (!opp.closeDate) return false;
        const closeDate = new Date(opp.closeDate);
        return closeDate >= startOfMonth && closeDate <= endOfMonth;
      })
      .reduce((sum, opp) => sum + (opp.value || 0), 0);

    // Calculate last 6 months revenue trend
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

      const monthRev = wonOpps
        .filter((opp) => {
          if (!opp.closeDate) return false;
          const closeDate = new Date(opp.closeDate);
          return closeDate >= monthStart && closeDate <= monthEnd;
        })
        .reduce((sum, opp) => sum + (opp.value || 0), 0);

      monthlyRevenue.push({
        month: monthStart.toLocaleString("default", {
          month: "short",
          year: "numeric",
        }),
        revenue: monthRev,
      });
    }

    // Calculate open opportunities and expected revenue based on actual pipeline values
    const openOppsForCount = opportunities.filter((opp) => opp.stage !== "resolved");
    const openCount = openOppsForCount.length;
    const expectedRevenue = totalPipelineValue; // use actual sum of open opportunity values

    res.json({
      data: {
        // Pipeline metrics
        totalPipelineValue,
        weightedForecast,
        averageDealSize,
        totalOpportunities: openOpps.length,
        byStage,

        // Revenue metrics
        actualRevenue,
        revenueThisMonth,
        lostValue,

        // Performance metrics
        winRate: Math.round(winRate * 10) / 10,
        wonDeals: wonOpps.length,
        lostDeals: lostOpps.length,
        totalClosed,
        avgDaysToClose,

        // Forecast
        closingThisMonth: {
          count: openCount,
          expectedRevenue: expectedRevenue,
        },

        // Trends
        monthlyRevenue,
      },
    });
  } catch (err) {
    console.error("getForecast error:", err);
    res.status(500).json({ error: "Failed to generate forecast" });
  }
};

// PUT /api/opportunities/:id/close
exports.closeOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, lostReason } = req.body;

    if (!status || !["won", "lost"].includes(status)) {
      return res.status(400).json({ error: 'Status must be "won" or "lost"' });
    }

    const opportunity = await Opportunity.findById(id);

    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    opportunity.status = status;
    opportunity.closeDate = new Date();
    opportunity.stage = status === "won" ? "resolved" : opportunity.stage;
    opportunity.probability = status === "won" ? 100 : 0;

    if (status === "lost" && lostReason) {
      opportunity.lostReason = lostReason;
    }

    await opportunity.save();

    res.json({ data: opportunity });
  } catch (err) {
    console.error("closeOpportunity error:", err);
    res.status(500).json({ error: "Failed to close opportunity" });
  }
};
