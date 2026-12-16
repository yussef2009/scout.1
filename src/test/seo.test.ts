import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const rootDir = path.resolve(process.cwd())

describe("SCOT SEO & Indexing Configuration", () => {
  it("enables search engine indexing in .figma/make/site.json", () => {
    const siteJsonPath = path.join(rootDir, ".figma", "make", "site.json")
    const siteJson = JSON.parse(fs.readFileSync(siteJsonPath, "utf8"))
    expect(siteJson.robots?.index).not.toBe(false)
    expect(siteJson.robots?.index).toBe(true)
  })

  it("provides public/robots.txt allowing crawling and linking the sitemap", () => {
    const robotsPath = path.join(rootDir, "public", "robots.txt")
    const robots = fs.readFileSync(robotsPath, "utf8")
    expect(robots).toContain("User-agent: *")
    expect(robots).toContain("Allow: /")
    expect(robots).toContain("Sitemap: https://www.scottech.tech/sitemap.xml")
    expect(robots).not.toContain("Disallow: /")
  })

  it("provides public/sitemap.xml with homepage and main routes", () => {
    const sitemapPath = path.join(rootDir, "public", "sitemap.xml")
    const sitemap = fs.readFileSync(sitemapPath, "utf8")
    expect(sitemap).toContain("https://www.scottech.tech/")
    expect(sitemap).toContain("https://www.scottech.tech/rankings")
    expect(sitemap).toContain("https://www.scottech.tech/explore")
    expect(sitemap).toContain("https://www.scottech.tech/plans")
    expect(sitemap).toContain("https://www.scottech.tech/wearable")
    expect(sitemap).toContain("https://www.scottech.tech/support")
  })
})
