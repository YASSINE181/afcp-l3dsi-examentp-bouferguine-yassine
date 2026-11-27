import { Article } from '../types/article';
import { DEFAULT_API_URL, API_TIMEOUT_MS } from '../config/api';

class ApiService {
  private baseUrl: string = DEFAULT_API_URL;

  public setBaseUrl(url: string) {
    this.baseUrl = url.replace(/\/+$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(options.headers || {}),
        },
      });
      clearTimeout(id);
      return response;
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }

  /**
   * Récupère la liste des articles depuis l'API.
   */
  async getArticles(): Promise<Article[]> {
    const res = await this.fetchWithTimeout(`${this.baseUrl}/articles`);
    if (!res.ok) {
      throw new Error(`Erreur HTTP ${res.status} lors de la récupération des articles`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  }

  /**
   * Crée un nouvel article sur l'API.
   */
  async createArticle(article: { code: string; designation: string; quantite: number }): Promise<Article> {
    const res = await this.fetchWithTimeout(`${this.baseUrl}/articles`, {
      method: 'POST',
      body: JSON.stringify({
        code: article.code,
        designation: article.designation,
        quantite: article.quantite,
      }),
    });

    if (!res.ok) {
      throw new Error(`Erreur HTTP ${res.status} lors de la création de l'article`);
    }
    return await res.json();
  }

  /**
   * Met à jour la quantité d'un article sur l'API.
   * Gère à la fois l'id et le code si l'id n'est pas connu.
   */
  async updateQuantity(articleId: string | undefined, code: string, newQuantity: number): Promise<Article> {
    let targetId = articleId;

    // Si on n'a pas d'ID, on cherche l'article par son code sur l'API
    if (!targetId) {
      try {
        const searchRes = await this.fetchWithTimeout(`${this.baseUrl}/articles?code=${encodeURIComponent(code)}`);
        if (searchRes.ok) {
          const list = await searchRes.json();
          if (Array.isArray(list) && list.length > 0 && list[0].id) {
            targetId = list[0].id;
          }
        }
      } catch (e) {
        // Ignorer et essayer directement avec code
      }
    }

    const pathId = targetId || code;
    const res = await this.fetchWithTimeout(`${this.baseUrl}/articles/${pathId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantite: newQuantity }),
    });

    if (!res.ok) {
      throw new Error(`Erreur HTTP ${res.status} lors de la mise à jour de la quantité`);
    }

    return await res.json();
  }
}

export const apiService = new ApiService();
