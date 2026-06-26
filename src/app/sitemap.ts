import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  // Get all published pages
  const pages = await prisma.page.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true },
  });

  // Get all published blogs
  const blogs = await prisma.blog.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true },
  });

  // Get all services
  const services = await prisma.service.findMany({
    select: { slug: true, updatedAt: true },
  });

  const pageUrls = pages.map((page) => ({
    url: `${baseUrl}/${page.slug}`,
    lastModified: page.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const blogUrls = blogs.map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: blog.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const serviceUrls = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: service.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  // Get all active locations with their hierarchy
  const locations = await prisma.location.findMany({
    where: { isActive: true },
    include: {
      parent: { include: { parent: true } },
      locationPage: { select: { isPublished: true, updatedAt: true } },
    },
  });

  const locationUrls = locations
    .filter((loc) => loc.locationPage?.isPublished)
    .map((loc) => {
      let url = "";
      if (loc.type === "STATE") url = `${baseUrl}/${loc.slug}`;
      else if (loc.type === "DISTRICT" && loc.parent) url = `${baseUrl}/${loc.parent.slug}/${loc.slug}`;
      else if (loc.type === "AREA" && loc.parent?.parent) url = `${baseUrl}/${loc.parent.parent.slug}/${loc.parent.slug}/${loc.slug}`;
      return {
        url,
        lastModified: loc.locationPage?.updatedAt || new Date(),
        changeFrequency: "weekly" as const,
        priority: loc.type === "STATE" ? 0.8 : loc.type === "DISTRICT" ? 0.7 : 0.6,
      };
    })
    .filter((u) => u.url);

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...pageUrls,
    ...blogUrls,
    ...serviceUrls,
    ...locationUrls,
  ];
}
