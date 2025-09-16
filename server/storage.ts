import { 
  type User, 
  type InsertUser,
  type UpsertUser,
  type Service, 
  type InsertService,
  type Category,
  type InsertCategory,
  type Order,
  type InsertOrder,
  type Review,
  type InsertReview
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users - Replit Auth required methods
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Services
  getServices(filters: { search?: string; categoryId?: string }): Promise<(Service & { provider?: User })[]>;
  getFeaturedServices(): Promise<(Service & { provider?: User })[]>;
  getUserServices(userId: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;

  // Orders
  getUserOrders(userId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;

  // Reviews
  getServiceReviews(serviceId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private categories: Map<string, Category>;
  private services: Map<string, Service>;
  private orders: Map<string, Order>;
  private reviews: Map<string, Review>;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.services = new Map();
    this.orders = new Map();
    this.reviews = new Map();
    
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categoriesData = [
      { name: "Programming & Development", nameAr: "البرمجة والتطوير", icon: "💻", color: "from-blue-50 to-blue-100" },
      { name: "Design & Creative", nameAr: "التصميم والإبداع", icon: "🎨", color: "from-green-50 to-green-100" },
      { name: "Digital Marketing", nameAr: "التسويق الرقمي", icon: "📢", color: "from-amber-50 to-amber-100" },
      { name: "Video & Animation", nameAr: "المونتاج والفيديو", icon: "🎬", color: "from-purple-50 to-purple-100" },
      { name: "Writing & Translation", nameAr: "الكتابة والترجمة", icon: "✍️", color: "from-pink-50 to-pink-100" },
      { name: "Education & Training", nameAr: "التدريب والتعليم", icon: "🎓", color: "from-indigo-50 to-indigo-100" },
    ];

    categoriesData.forEach(cat => {
      const id = randomUUID();
      this.categories.set(id, {
        id,
        ...cat,
        serviceCount: Math.floor(Math.random() * 1000) + 100,
      });
    });

    // Seed sample users
    const sampleUsers = [
      {
        email: "mohamed@example.com",
        displayName: "محمد العلي",
        username: "mohamed_ali",
        bio: "مطور ويب محترف مع خبرة 5 سنوات في React وNode.js",
        firstName: "محمد",
        lastName: "العلي",
        rating: "4.9",
        totalOrders: 127,
      },
      {
        email: "fatima@example.com",
        displayName: "فاطمة أحمد",
        username: "fatima_design",
        bio: "مصممة جرافيك وخبيرة في التسويق الرقمي",
        firstName: "فاطمة",
        lastName: "أحمد",
        rating: "4.8",
        totalOrders: 89,
      },
    ];

    sampleUsers.forEach(userData => {
      const id = randomUUID();
      this.users.set(id, {
        id,
        ...userData,
        profileImageUrl: null,
        isAdmin: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    // Seed sample services
    const sampleServices = [
      {
        title: "تصميم تطبيق جوال احترافي مع واجهة مستخدم حديثة",
        description: "أقدم لك خدمة تصميم تطبيقات الجوال الاحترافية مع واجهات مستخدم حديثة وجذابة. خبرة تزيد عن 5 سنوات في تصميم UI/UX مع التركيز على تجربة المستخدم المثلى.",
        priceUsd: "150",
        priceBtc: "0.005",
        deliveryDays: 7,
        features: ["تصميمات عالية الجودة بصيغة PSD/Figma", "3 مراجعات مجانية", "تصميم متجاوب لجميع الشاشات", "كود CSS قابل للاستخدام"],
        tags: ["UI/UX", "موبايل"],
        rating: "4.9",
        reviewCount: 127,
        orderCount: 45,
        isFeatured: true,
      },
      {
        title: "إدارة حملات إعلانية متقدمة على منصات التواصل",
        description: "خدمة إدارة شاملة للحملات الإعلانية على فيسبوك، إنستاجرام، وجوجل مع تحليل مفصل للنتائج وتحسين مستمر للأداء.",
        priceUsd: "200",
        priceBtc: "0.007",
        deliveryDays: 5,
        features: ["إعداد الحملات الإعلانية", "استهداف دقيق للجمهور", "تقارير أداء أسبوعية", "تحسين مستمر للحملات"],
        tags: ["إعلانات", "تسويق"],
        rating: "4.8",
        reviewCount: 89,
        orderCount: 32,
        isFeatured: true,
      },
    ];

    const categoryIds = Array.from(this.categories.keys());
    const userIds = Array.from(this.users.keys());

    sampleServices.forEach((serviceData, index) => {
      const id = randomUUID();
      this.services.set(id, {
        id,
        ...serviceData,
        categoryId: categoryIds[index % categoryIds.length],
        providerId: userIds[index % userIds.length],
        images: [],
        price: serviceData.priceUsd,
        isActive: true,
        createdAt: new Date(),
      });
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Find existing user by id if provided, otherwise create new one
    const existingUser = userData.id ? this.users.get(userData.id) : undefined;
    
    if (existingUser) {
      // Update existing user
      const updatedUser = { 
        ...existingUser, 
        ...userData,
        updatedAt: new Date()
      };
      this.users.set(updatedUser.id, updatedUser);
      return updatedUser;
    } else {
      // Create new user
      const id = userData.id || randomUUID();
      const user: User = { 
        ...userData, 
        id,
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        bio: userData.bio || null,
        isAdmin: userData.isAdmin || false,
        rating: userData.rating || "0",
        totalOrders: userData.totalOrders || 0,
        createdAt: userData.createdAt || new Date(),
        updatedAt: userData.updatedAt || new Date(),
      };
      this.users.set(id, user);
      return user;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id,
      email: insertUser.email || null,
      firstName: insertUser.firstName || null,
      lastName: insertUser.lastName || null,
      profileImageUrl: insertUser.profileImageUrl || null,
      username: insertUser.username,
      displayName: insertUser.displayName,
      bio: insertUser.bio || null,
      isAdmin: false,
      rating: "0",
      totalOrders: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { ...insertCategory, id, serviceCount: 0 };
    this.categories.set(id, category);
    return category;
  }

  // Services
  async getServices(filters: { search?: string; categoryId?: string }): Promise<(Service & { provider?: User })[]> {
    let services = Array.from(this.services.values());
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      services = services.filter(service => 
        service.title.toLowerCase().includes(searchLower) ||
        service.description.toLowerCase().includes(searchLower)
      );
    }
    
    if (filters.categoryId) {
      services = services.filter(service => service.categoryId === filters.categoryId);
    }

    return services.map(service => ({
      ...service,
      provider: this.users.get(service.providerId || ''),
    }));
  }

  async getFeaturedServices(): Promise<(Service & { provider?: User })[]> {
    const featuredServices = Array.from(this.services.values()).filter(service => service.isFeatured);
    return featuredServices.map(service => ({
      ...service,
      provider: this.users.get(service.providerId || ''),
    }));
  }

  async getUserServices(userId: string): Promise<Service[]> {
    return Array.from(this.services.values()).filter(service => service.providerId === userId);
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { 
      id,
      title: insertService.title,
      description: insertService.description,
      categoryId: insertService.categoryId || null,
      providerId: insertService.providerId || null,
      images: (insertService.images as string[]) || [],
      price: insertService.price,
      priceUsd: insertService.priceUsd,
      priceBtc: insertService.priceBtc || null,
      deliveryDays: insertService.deliveryDays,
      features: (insertService.features as string[]) || [],
      tags: (insertService.tags as string[]) || [],
      rating: "0",
      reviewCount: 0,
      orderCount: 0,
      isActive: true,
      isFeatured: false,
      createdAt: new Date(),
    };
    this.services.set(id, service);
    return service;
  }

  // Orders
  async getUserOrders(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => 
      order.buyerId === userId || order.sellerId === userId
    );
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id,
      serviceId: insertOrder.serviceId || null,
      buyerId: insertOrder.buyerId || null,
      sellerId: insertOrder.sellerId || null,
      status: insertOrder.status || "pending",
      currency: insertOrder.currency || "USD",
      notes: insertOrder.notes || null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.orders.set(id, order);
    return order;
  }

  // Reviews
  async getServiceReviews(serviceId: string): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.serviceId === serviceId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = { 
      ...insertReview, 
      id,
      serviceId: insertReview.serviceId || null,
      orderId: insertReview.orderId || null,
      reviewerId: insertReview.reviewerId || null,
      comment: insertReview.comment || null,
      createdAt: new Date(),
    };
    this.reviews.set(id, review);
    return review;
  }
}

export const storage = new MemStorage();
