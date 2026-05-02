import { describe, expect, it } from "@jest/globals";

import { ApiError } from "@/lib/api";
import { mapProjectCreateError, normalizeProjectCreateInput, validateProjectCreateInput } from "@/lib/projects";

describe("project create helpers", () => {
  it("normalizes and trims whitespace", () => {
    const normalized = normalizeProjectCreateInput({
      name: "  My    Project  ",
      client_name: "  Client   Name ",
      event_name: "  Event  ",
    });
    expect(normalized).toEqual({
      name: "My Project",
      client_name: "Client Name",
      event_name: "Event",
      event_at: null,
    });
  });

  it("validates required name", () => {
    const errors = validateProjectCreateInput({ name: "   " });
    expect(errors.name).toBe("Project name is required.");
  });

  it("maps 422 API errors to field and global feedback", () => {
    const err = new ApiError(422, "validation_error", "Validation failed", "req-1");
    const mapped = mapProjectCreateError(err);
    expect(mapped.fieldErrors.name).toBeTruthy();
    expect(mapped.globalError).toBe("Validation failed");
  });
});
