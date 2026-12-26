import { adminOnly } from "../src/middlewares/admin.middleware";
import { optionalAuth, protect } from "../src/middlewares/auth.middleware";
import { generateToken } from "../src/utils/jwt";

const makeRes = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  res.cookie = jest.fn(() => res);
  return res;
};
const makeReq = (over: any = {}): any => ({ headers: {}, cookies: {}, path: "/products", method: "GET", ...over });

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => undefined);
});

describe("protect", () => {
  it("rejects a request with no token", () => {
    const res = makeRes();
    const next = jest.fn();
    protect(makeReq(), res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts a valid bearer token and sets the user", () => {
    const req = makeReq({ headers: { authorization: `Bearer ${generateToken("u1", "user")}` } });
    const next = jest.fn();
    protect(req, makeRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual({ id: "u1", role: "user" });
  });

  it("accepts a valid cookie token", () => {
    const req = makeReq({ cookies: { token: generateToken("u2", "admin") } });
    const next = jest.fn();
    protect(req, makeRes(), next);
    expect(req.user.role).toBe("admin");
  });

  it("rejects a tampered token", () => {
    const res = makeRes();
    const next = jest.fn();
    protect(makeReq({ cookies: { token: generateToken("u1", "user") + "x" } }), res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("optionalAuth", () => {
  it("gives a new visitor a guest id", () => {
    const req = makeReq();
    const res = makeRes();
    optionalAuth(req, res, jest.fn());
    expect(req.isGuest).toBe(true);
    expect(req.guestId).toMatch(/^guest_/);
    expect(res.cookie).toHaveBeenCalledWith("guestId", req.guestId, expect.objectContaining({ httpOnly: true }));
  });

  it("keeps an existing guest id", () => {
    const req = makeReq({ cookies: { guestId: "guest_abc" } });
    const res = makeRes();
    optionalAuth(req, res, jest.fn());
    expect(req.guestId).toBe("guest_abc");
    expect(res.cookie).not.toHaveBeenCalled();
  });
});

describe("adminOnly", () => {
  it.each([[undefined], [{ id: "u1", role: "user" }]])("blocks %p", (user) => {
    const res = makeRes();
    const next = jest.fn();
    adminOnly(makeReq({ user }), res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("lets an admin through", () => {
    const next = jest.fn();
    adminOnly(makeReq({ user: { id: "a1", role: "admin" } }), makeRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
