import { describe, expect, it } from "vitest";
import { ValidationError } from "@/lib/errors";
import {
  validateCreateIdeaInput,
  validatePerformanceMetricInput,
  validatePublishedUrl,
} from "@/models/validators";
import { calculateEngagementRate } from "@/services/analyticsMetrics";
import {
  computeScriptMetrics,
  countWords,
  estimateDurationSeconds,
  formatDuration,
} from "@/services/scriptMetrics";

describe("Unit Tests — Script Metrics, Analytics Formula & Validators", () => {
  it("TC-06 & TC-20: counts words across irregular whitespace and computes WPM duration", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n\t  ")).toBe(0);
    expect(countWords("  hello   world \n wellvium  ")).toBe(3);

    const words140 = Array.from({ length: 140 }, (_, i) => `word${i}`).join(" ");
    const metrics = computeScriptMetrics(words140, 140);
    expect(metrics.wordCount).toBe(140);
    expect(metrics.estimatedDurationSeconds).toBe(60);
    expect(metrics.estimatedDurationFormatted).toBe("01:00");

    const emptyMetrics = computeScriptMetrics("", 140);
    expect(emptyMetrics.wordCount).toBe(0);
    expect(emptyMetrics.estimatedDurationSeconds).toBe(0);
    expect(emptyMetrics.estimatedDurationFormatted).toBe("00:00");

    expect(formatDuration(75)).toBe("01:15");
    expect(() => estimateDurationSeconds(50, 0)).toThrow(ValidationError);
    expect(() => estimateDurationSeconds(50, -100)).toThrow(ValidationError);
  });

  it("TC-11 & TC-19: calculates engagement rate accurately and safely handles zero views", () => {
    expect(calculateEngagementRate(1000, 80, 15, 5)).toBe(10);
    expect(calculateEngagementRate(200, 7, 2, 1)).toBe(5);
    expect(calculateEngagementRate(0, 5, 2, 1)).toBe(0);
    expect(calculateEngagementRate(-1, 5, 0, 0)).toBe(0);
  });

  it("validates idea inputs, URLs, and non-negative metrics", () => {
    expect(() =>
      validateCreateIdeaInput({
        title: "   ",
        category: "Sleep & Recovery",
        priority: "HIGH",
      })
    ).toThrow(ValidationError);

    expect(() =>
      validateCreateIdeaInput({
        title: "Valid Title",
        category: "Invalid Category",
        priority: "HIGH",
      })
    ).toThrow(ValidationError);

    expect(() => validatePublishedUrl("not-a-url")).toThrow(ValidationError);
    expect(() => validatePublishedUrl("ftp://example.com/video")).toThrow(ValidationError);
    expect(validatePublishedUrl("https://youtube.com/shorts/xyz")).toBe(
      "https://youtube.com/shorts/xyz"
    );

    expect(() =>
      validatePerformanceMetricInput({
        publicationId: 1,
        views: -5,
        likes: 10,
        comments: 1,
        shares: 0,
      })
    ).toThrow(ValidationError);
  });
});
