import React, { useRef, useEffect } from "react";
import * as d3 from "d3";
import {
  detectChartType,
  processSingleSeriesData,
  processMultiSeriesData,
  CHART_COLORS,
} from "../utils/chartUtils";

const Chart = ({ title, data }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous chart

    // Chart dimensions
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    // Create main group
    const g = svg
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const chartType = detectChartType(data);

    if (chartType === "single-series") {
      renderSingleSeries(g, data, width, height);
    } else if (chartType === "multi-series") {
      renderMultiSeries(g, data, width, height);
    }
  }, [data]);

  const renderSingleSeries = (g, rawData, width, height) => {
    const processedData = processSingleSeriesData(rawData);

    if (processedData.length === 0) return;

    // Scales
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(processedData, (d) => d[0]))
      .range([0, width]);

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(processedData, (d) => d[1]))
      .range([height, 0]);

    // Line generator
    const line = d3
      .line()
      .x((d) => xScale(d[0]))
      .y((d) => yScale(d[1]))
      .curve(d3.curveMonotoneX);

    // Add axes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale));

    g.append("g").call(d3.axisLeft(yScale));

    // Add line
    g.append("path")
      .datum(processedData)
      .attr("fill", "none")
      .attr("stroke", "#0066cc")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Add dots
    g.selectAll(".dot")
      .data(processedData)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", (d) => xScale(d[0]))
      .attr("cy", (d) => yScale(d[1]))
      .attr("r", 4)
      .attr("fill", "#0066cc");
  };

  const renderMultiSeries = (g, rawData, width, height) => {
    const seriesData = processMultiSeriesData(rawData);
    const colors = [
      CHART_COLORS.SERIES_1,
      CHART_COLORS.SERIES_2,
      CHART_COLORS.SERIES_3,
    ];

    // Get all data points for scaling
    const allPoints = seriesData.flat();
    if (allPoints.length === 0) return;

    // Scales
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(allPoints, (d) => d[0]))
      .range([0, width]);

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(allPoints, (d) => d[1]))
      .range([height, 0]);

    // Line generator
    const line = d3
      .line()
      .x((d) => xScale(d[0]))
      .y((d) => yScale(d[1]))
      .curve(d3.curveMonotoneX);

    // Add axes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale));

    g.append("g").call(d3.axisLeft(yScale));

    // Render each series
    seriesData.forEach((series, index) => {
      if (series.length === 0) return;

      const color = colors[index];

      // Add line
      g.append("path")
        .datum(series)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 2)
        .attr("d", line);

      // Add dots
      g.selectAll(`.dots-series-${index}`)
        .data(series)
        .enter()
        .append("circle")
        .attr("class", `dots-series-${index}`)
        .attr("cx", (d) => xScale(d[0]))
        .attr("cy", (d) => yScale(d[1]))
        .attr("r", 3)
        .attr("fill", color);
    });
  };

  return (
    <div style={{ margin: "20px 0" }}>
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>{title}</h2>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default Chart;
