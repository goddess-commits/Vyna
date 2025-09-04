import { type Card, type InsertCard } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getCard(id: string): Promise<Card | undefined>;
  getAllCards(): Promise<Card[]>;
  createCard(card: InsertCard): Promise<Card>;
  updateCard(id: string, updates: Partial<InsertCard>): Promise<Card | undefined>;
  deleteCard(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private cards: Map<string, Card>;

  constructor() {
    this.cards = new Map();
    
    // Add some initial cards for demonstration
    const initialCards: Card[] = [
      {
        id: "1",
        title: "Workspace Design Tips",
        content: "Creating the perfect workspace environment for maximum productivity and creativity. Learn about ergonomic setups, lighting considerations, and organization techniques that can transform your work experience.",
        author: "@designpro",
        imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        likes: "324",
        comments: "18",
        shares: "12",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
      {
        id: "2",
        title: "Minimalist Living",
        content: "Transform your living space with these simple minimalist design principles and natural elements. Discover how less can truly be more when it comes to creating a peaceful, functional home environment.",
        author: "@homedecor",
        imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        likes: "189",
        comments: "25",
        shares: "8",
        createdAt: new Date("2024-01-01T08:00:00Z"),
      },
      {
        id: "3",
        title: "Coffee Culture",
        content: "Discover the art of brewing the perfect cup and understanding coffee bean origins from around the world. From single-origin beans to complex brewing methods, explore the rich world of coffee.",
        author: "@coffeelovers",
        imageUrl: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        likes: "567",
        comments: "42",
        shares: "28",
        createdAt: new Date("2024-01-01T06:00:00Z"),
      },
    ];

    initialCards.forEach(card => {
      this.cards.set(card.id, card);
    });
  }

  async getCard(id: string): Promise<Card | undefined> {
    return this.cards.get(id);
  }

  async getAllCards(): Promise<Card[]> {
    return Array.from(this.cards.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createCard(insertCard: InsertCard): Promise<Card> {
    const id = randomUUID();
    const card: Card = {
      ...insertCard,
      id,
      likes: "0",
      comments: "0",
      shares: "0",
      createdAt: new Date(),
    };
    this.cards.set(id, card);
    return card;
  }

  async updateCard(id: string, updates: Partial<InsertCard>): Promise<Card | undefined> {
    const existingCard = this.cards.get(id);
    if (!existingCard) return undefined;

    const updatedCard: Card = {
      ...existingCard,
      ...updates,
    };
    this.cards.set(id, updatedCard);
    return updatedCard;
  }

  async deleteCard(id: string): Promise<boolean> {
    return this.cards.delete(id);
  }
}

export const storage = new MemStorage();
