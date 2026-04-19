const request = require("supertest");
const app = require("../src/app");

describe("fallback routes", () => {
  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/definitely-missing");

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Route not found: GET /definitely-missing");
  });

  it("handles browser favicon requests without an error", async () => {
    const res = await request(app).get("/favicon.ico");

    expect(res.statusCode).toBe(204);
    expect(res.text).toBe("");
  });
});
