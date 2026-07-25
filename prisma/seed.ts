import { PrismaClient, LeadStatus } from "@prisma/client";

const prisma = new PrismaClient();

const budgetRanges = ["<$1k", "$1k–5k", "$5k–20k", "$20k+"];

const seedLeads: Array<{
  name: string;
  email: string;
  budgetRange: string;
  message: string;
  status: LeadStatus;
}> = [
  {
    name: "Priya Nair",
    email: "priya@harvestandco.com",
    budgetRange: budgetRanges[2],
    message:
      "Looking to migrate our Shopify store off a custom theme that's slowing down checkout. Launch deadline is in 6 weeks.",
    status: "NEW",
  },
  {
    name: "Marcus Webb",
    email: "marcus@northpeakdigital.io",
    budgetRange: budgetRanges[3],
    message:
      "We need a full storefront rebuild plus a custom loyalty program integration. Team of 4 on our side, ready to move fast.",
    status: "NEW",
  },
  {
    name: "Elena Torres",
    email: "elena.torres@storelens.app",
    budgetRange: budgetRanges[1],
    message:
      "Small DTC brand, current site is on Wix and we've outgrown it. Want to understand what a Shopify migration would cost.",
    status: "CONTACTED",
  },
  {
    name: "Devon Clarke",
    email: "devon@clarkecommerce.co",
    budgetRange: budgetRanges[2],
    message:
      "Referred by a friend. Need help with a product page redesign and speeding up mobile load times.",
    status: "CONTACTED",
  },
  {
    name: "Sofia Marchetti",
    email: "sofia@marchettigoods.com",
    budgetRange: budgetRanges[0],
    message:
      "Just exploring options right now, not ready to commit to anything yet. What's your typical project timeline?",
    status: "NEW",
  },
  {
    name: "James Okafor",
    email: "james.okafor@peakform.us",
    budgetRange: budgetRanges[3],
    message:
      "Enterprise fitness brand looking to consolidate three regional storefronts into one Shopify Plus instance.",
    status: "CLOSED",
  },
  {
    name: "Rachel Kim",
    email: "rachel@thekimhouse.com",
    budgetRange: budgetRanges[1],
    message:
      "Home goods store, current conversion rate is low and we suspect it's the checkout flow. Can you audit it first?",
    status: "CLOSED",
  },
  {
    name: "Tom Ashford",
    email: "tom@ashfordoutdoor.com",
    budgetRange: budgetRanges[2],
    message:
      "Outdoor gear retailer. Need a Shopify build with heavy filtering/faceted search for a large catalog (2000+ SKUs).",
    status: "NEW",
  },
];

async function main() {
  console.log("Seeding leads...");

  await prisma.lead.deleteMany();

  for (const lead of seedLeads) {
    await prisma.lead.create({ data: lead });
  }

  console.log(`Seeded ${seedLeads.length} leads.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
