import { db } from "./db";
import { templates } from "@shared/schema";

const freeTemplates = [
  // Product Demo Templates
  {
    name: "Product Launch",
    description: "Dynamic product showcase with key features and benefits",
    category: "product_demo" as const,
    prompt: "Introduce our revolutionary new product that's transforming the market. Open with a captivating view showcasing its sleek, modern design and premium build quality. Highlight three core features that set it apart: advanced technology powering performance, intuitive interface making it easy to use, and sustainable materials reflecting environmental commitment. Demonstrate real-world applications showing how it solves problems and improves daily life. Feature close-up shots emphasizing attention to detail, craftsmanship, and premium materials. Include customer testimonials validating the product's value. Build excitement by revealing competitive pricing making quality accessible. End with a strong call-to-action encouraging viewers to be first to experience this game-changing innovation. Create exclusivity and urgency driving immediate interest and pre-orders for this revolutionary product launch announcement.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  {
    name: "App Demo",
    description: "Mobile app walkthrough highlighting core functionality",
    category: "product_demo" as const,
    prompt: "Welcome to a comprehensive tour of our groundbreaking mobile application simplifying complex tasks with elegant simplicity. Begin by showing the beautiful, intuitive home screen with clean, modern interface designed for effortless navigation. Walk through the onboarding process getting new users productive in seconds. Demonstrate core features: powerful search finding what you need instantly, seamless sync across devices keeping data always available, smart notifications keeping you informed without overwhelming, and customization options letting users tailor their experience. Show real scenarios where the app saves time, reduces stress, and increases productivity. Highlight security features protecting user data with industry-leading encryption. Include testimonials praising ease of use and time-saving capabilities. Showcase integration with popular services and tools users already love. Conclude with download statistics and ratings demonstrating widespread adoption and satisfaction.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  
  // Testimonial Templates
  {
    name: "Customer Success Story",
    description: "Authentic customer testimonial with results",
    category: "testimonial" as const,
    prompt: "Hello, I'm thrilled to share my incredible experience with this product that completely transformed my business. Six months ago, I was struggling with inefficient workflows costing me hours daily and causing endless frustration. Then I discovered this solution that understood my exact pain points. From day one, onboarding was smooth and intuitive – I was running in under an hour. Within the first week, I noticed dramatic improvements. Tasks taking three hours were suddenly done in thirty minutes. The automation features are brilliant, interface is beautiful and easy to navigate, and support has been exceptional. After three months, I've increased productivity by 300%, reduced errors by 85%, and reclaimed my time to focus on growing my business. My revenue increased 40% directly from the time savings. I can't recommend this highly enough – it's a complete game-changer delivering real, measurable results.",
    isPremium: false,
    provider: "tavus" as const,
    duration: 12,
  },
  {
    name: "5-Star Review",
    description: "Enthusiastic review from satisfied customer",
    category: "testimonial" as const,
    prompt: "I have to tell you about my experience because this genuinely deserves every bit of praise it's getting. I'm someone who's tried countless solutions and I'm usually skeptical, but this time reality exceeded expectations. What impressed me most was how thoughtfully everything is designed – it's clear real experts built this with genuine care for user experience. Features aren't gimmicks; they're practical tools solving real problems I face daily. I especially love how intuitive the interface is – I didn't need tutorials, everything just makes sense. Speed is incredible, reliability has been perfect, and attention to detail shows in every interaction. Customer service is outstanding. After two months, it's essential to my workflow. I've recommended it to my entire team and anyone who'll listen. Value for price is outstanding – I've used premium solutions costing five times more that don't deliver half the results. Five stars isn't enough!",
    isPremium: false,
    provider: "tavus" as const,
    duration: 10,
  },
  
  // Social Media Templates
  {
    name: "Instagram Story",
    description: "Eye-catching vertical content for Instagram stories",
    category: "social" as const,
    prompt: "Hey everyone! Get ready for this quick story that's about to blow your mind. Start with an eye-catching visual hook immediately grabbing attention in the endless scroll. Use vibrant colors, bold typography, and dynamic motion graphics feeling native to Instagram's aesthetic. Include interactive elements like polls, questions, or swipe-up prompts driving engagement. Show authentic, behind-the-scenes moments feeling personal and relatable, not overly polished or corporate. Feature user-generated content adding social proof and authenticity. Add trending music resonating with your target audience. Include brand elements subtly but consistently – logo, colors, fonts. Create FOMO with limited-time offers, exclusive previews, or breaking news. Use quick cuts and transitions every 2-3 seconds maintaining attention. Add captions for viewers watching without sound. End with clear, actionable call-to-action: swipe up, DM us, tag a friend, visit link in bio.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 8,
  },
  {
    name: "TikTok Trend",
    description: "Viral-style short video for TikTok",
    category: "social" as const,
    prompt: "Okay so I just discovered something absolutely wild you need to see right now. Open with a hook so powerful viewers literally can't scroll past – a surprising statement, relatable problem, or intriguing question creating instant curiosity. Jump into content within the first second because attention spans are measured in milliseconds. Use trending sounds, effects, and transitions the algorithm currently favors maximizing reach and discoverability. Show authentic personality – be real, be relatable, be yourself because polished corporate content doesn't perform well. Add text overlays complementing audio and making content accessible without sound. Use quick cuts, dynamic angles, and engaging visuals keeping viewers watching through to boost completion rate. Include plot twist, surprise reveal, or satisfying conclusion delivering on your hook's promise. Incorporate popular challenges, trending hashtags, or viral formats with your unique spin. Create shareable content – funny, inspiring, educational, or emotionally resonant.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  
  // Explainer Templates
  {
    name: "How It Works",
    description: "Step-by-step explanation of product or service",
    category: "explainer" as const,
    prompt: "Let me walk you through exactly how this works in a way that makes perfect sense, even if you're completely new. We're breaking down what seems complicated into simple, easy-to-follow steps anyone can understand. First, the big picture: what this does and why it matters. Imagine facing a common problem people struggle with daily. This solution addresses that directly with an innovative approach making sense once you see it in action. Now, step by step. Step one: initial setup taking just minutes requiring no technical expertise. Step two: core functionality doing heavy lifting automatically using smart technology working behind the scenes. Step three: results you'll see and how quickly based on typical user experiences. Throughout, the interface guides you with clear instructions, helpful tooltips, and visual feedback. System is designed with simplicity so complex operations happen with just few clicks. Think of it as easy as ordering your favorite coffee online.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 12,
  },
  {
    name: "Quick Tutorial",
    description: "Fast-paced tutorial for beginners",
    category: "explainer" as const,
    prompt: "Welcome to the fastest, most practical tutorial getting you running in minutes. We're skipping fluff and focusing exclusively on what you need to know to start seeing results right away. Let's dive in. First things first: the absolute basics forming the foundation. You don't need every technical detail, just these core concepts making everything else make sense. Now, the most essential feature 80% of users rely on daily. Here's exactly how to access, activate, and use it effectively from day one. Pay attention because this is where beginners make mistakes, but I'll show you the shortcut pros use avoiding those issues. Let's do a real example together showing exactly how this applies to actual use cases you'll encounter. Notice how intuitive it becomes once you understand the logic. Here are three power tips saving tons of time: this keyboard shortcut speeding up workflow dramatically, this setting most people don't know about, and this feature unlocking advanced capabilities without adding complexity.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  
  // Promo Templates
  {
    name: "Limited Time Offer",
    description: "Urgency-driven promotional video",
    category: "promo" as const,
    prompt: "Stop everything and pay attention because this offer is only available for very limited time and you absolutely don't want to miss this incredible opportunity. For the next 48 hours only, we're offering something truly exceptional we've never done before. We're talking about massive savings up to 50% off our premium products normally priced at $299 but during this exclusive window, grab them for just $149. That's $150 savings going straight back into your pocket. But wait, there's more: when you order during this limited-time promotion, we're including three bonus items absolutely free, valued over $200, perfectly complementing your purchase. First bonus is our premium training course normally selling for $97. Second bonus is lifetime access to our exclusive community connecting with thousands of other users. Third bonus is priority customer support getting you to front of the line. This offer expires in exactly 48 hours, and once the timer hits zero, prices return to normal and bonuses disappear forever. Don't let this opportunity slip away.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  {
    name: "Flash Sale",
    description: "High-energy sale announcement",
    category: "promo" as const,
    prompt: "FLASH SALE ALERT! This is not a drill! Right now, for the next 3 hours only, everything on our site is up to 70% off in the biggest, most insane flash sale we've ever done. Check this out: our bestselling product never going on sale, normally $199 and selling out constantly, is marked down to just $59 right now. That's 70% off for the next few hours. Our premium collection retailing for $499? Get it for $149. Our deluxe bundle valued at $899? Yours for only $269. These prices are absolutely ridiculous, but that's exactly the point of a flash sale – shocking deals creating a frenzy. Best part? We're including free shipping on every single order, no minimum required. Plus, first 100 customers get additional mystery gift worth up to $50. We're already 62 customers in, so move fast. Here's the catch: this flash sale ends in exactly 3 hours. At the third hour, prices instantly return to normal. These deals are first-come, first-served. Don't wait – just click, add to cart, and check out before you miss these once-in-a-lifetime deals!",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 8,
  },
  
  // Announcement Templates
  {
    name: "Big News",
    description: "Major company announcement or update",
    category: "announcement" as const,
    prompt: "We have incredibly exciting news to share today, and we've been working on this behind the scenes for months. This is a major milestone for our company and everyone who's been part of our journey. We're thrilled to announce we've officially launched our biggest expansion yet, bringing our products and services to 15 new countries across three continents, making what you love accessible to millions more people worldwide. This expansion represents two years of planning and countless hours from our incredible team to ensure we maintain the quality you expect. But that's not all. Alongside this global expansion, we're unveiling our brand new product line developed based directly on your feedback and suggestions over the past year. We've listened to every comment, email, survey response, and poured that insight into creating something truly special. This new product line includes five innovative solutions addressing the most common challenges you've told us about. We're committed to growing responsibly and continuing to innovate based on what matters most to you.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
  {
    name: "New Feature",
    description: "Introduce new product feature or update",
    category: "announcement" as const,
    prompt: "Today we're incredibly excited to introduce a powerful new feature transforming how you use our product and making your workflow significantly easier and faster. This is something many have been requesting, and we've worked tirelessly to build it right. Meet our latest innovation: an advanced automation system intelligently handling repetitive tasks so you can focus on what really matters. This feature analyzes your usage patterns and learns what tasks you do most frequently. Then, it proactively suggests automation workflows handling those tasks with zero manual effort. For example, if you regularly export reports on Fridays, the system notices that pattern and offers to automate it with custom formatting and automatic delivery. The interface is beautifully simple – just few clicks setting up automation that would normally require technical skills. We've included smart error handling alerting you immediately if something unexpected happens. Early beta testers reported saving 5-10 hours per week. This feature rolls out to all users today starting with Pro and Agency plans.",
    isPremium: false,
    provider: "huggingface" as const,
    duration: 10,
  },
];

export async function seedTemplates() {
  try {
    console.log("Seeding free community templates...");
    
    // Check if templates already exist
    const existingTemplates = await db.select().from(templates);
    
    if (existingTemplates.length > 0) {
      console.log(`Found ${existingTemplates.length} existing templates. Skipping seed.`);
      return;
    }
    
    // Insert free templates
    await db.insert(templates).values(freeTemplates);
    
    console.log(`✅ Successfully seeded ${freeTemplates.length} free community templates!`);
  } catch (error) {
    console.error("Error seeding templates:", error);
    throw error;
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedTemplates()
    .then(() => {
      console.log("Template seeding complete!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Template seeding failed:", error);
      process.exit(1);
    });
}
