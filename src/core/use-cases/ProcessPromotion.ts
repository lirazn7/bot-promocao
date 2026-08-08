import { IPromotionRepository } from '../../ports/repositories/IPromotionRepository';
import { IAffiliateService } from '../../ports/services/IAffiliateService';
import { INotifierService } from '../../ports/services/INotifierService';
import { Promotion } from '../domain/entities/Promotion';

export default interface ProcessPromotionInput {
  title: string;
  url: string;
  originalId: string;
  store: string;
  price: number;
  originalPrice?: number;
}

export class ProcessPromotion {
  // Padrão de Injeção de Dependências (Dependency Injection)
  constructor(
    private readonly promotionRepository: IPromotionRepository,
    private readonly affiliateService: IAffiliateService,
    private readonly notifierService: INotifierService
  ) {}

  async execute(input: ProcessPromotionInput): Promise<void> {
    // 1. Cria a entidade blindada
    const promotion = Promotion.create({
      title: input.title,
      url: input.url,
      originalId: input.originalId,
      store: input.store,
      price: input.price,
      originalPrice: input.originalPrice,
    });

    // 2. Verifica duplicidade (banco de dados)
    const alreadyExists = await this.promotionRepository.existsByUrl(promotion.url);
    if (alreadyExists) {
      console.log(`[ProcessPromotion] Promoção já processada anteriormente: ${promotion.url}`);
      return; 
    }

    // 3. Converte o link para afiliado
    const affiliateLink = await this.getAffiliateLink(promotion.url);
    promotion.updateToAffiliateLink(affiliateLink);

    // 4. Persiste no histórico
    await this.promotionRepository.save(promotion);

    // 5. Despacha a notificação para a fila/whatsapp
    await this.notifierService.send(promotion);
  }

  // Fallback: garante que uma falha na API da Shopee/Amazon não trave o robô
  private async getAffiliateLink(url: string): Promise<string> {
    try {
      return await this.affiliateService.generateAffiliateLink(url);
    } catch (error) {
      console.error("[ProcessPromotion] Falha na API de afiliados. Enviando link original.", error);
      return url; 
    }
  }
}