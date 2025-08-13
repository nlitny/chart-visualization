// Detect chart type based on data structure
export const detectChartType = (data) => {
  if (!data || data.length === 0) return null;

  // Check the first non-null value to determine type
  for (let i = 0; i < data.length; i++) {
    const [timestamp, value] = data[i];
    if (value !== null) {
      return Array.isArray(value) ? "multi-series" : "single-series";
    }
  }
  return "single-series"; // default fallback
};

// Process single series data (filter out null values)
export const processSingleSeriesData = (data) => {
  return data.filter(([timestamp, value]) => value !== null);
};

// Process multi-series data (extract individual series)
export const processMultiSeriesData = (data) => {
  const series = [[], [], []]; // Three series for three lines

  data.forEach(([timestamp, values]) => {
    if (Array.isArray(values)) {
      values.forEach((value, index) => {
        if (value !== null && index < 3) {
          series[index].push([timestamp, value]);
        }
      });
    }
  });

  return series;
};

// Chart colors for multi-series
export const CHART_COLORS = {
  SERIES_1: "#0066cc", // Blue
  SERIES_2: "#00cc66", // Green
  SERIES_3: "#cc0000", // Red
};
