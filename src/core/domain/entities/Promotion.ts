import { Money } from '../value-objects/Money';
import { InvalidPromotionError } from '../errors/InvalidPromotionError';

export interface PromotionProps {
  id?: string; // Opcional pois será gerado pelo banco na criação
  title: string;
  url: string;
  originalId: string;
  store: string;
  price: number;
  originalPrice?: number;
  createdAt?: Date;
}

export class Promotion {
  private readonly _id?: string;
  private readonly _title: string;
  private _url: string;
  private readonly _originalId: string;
  private readonly _store: string;
  private readonly _price: Money;
  private readonly _originalPrice?: Money;
  private readonly _createdAt: Date;

  private constructor(props: PromotionProps) {
    this._id = props.id;
    this._title = props.title;
    this._url = props.url;
    this._originalId = props.originalId;
    this._store = props.store;
    this._price = Money.create(props.price);
    
    if (props.originalPrice) {
      this._originalPrice = Money.create(props.originalPrice);
    }
    
    this._createdAt = props.createdAt || new Date();
  }

  // Factory Method para validação na criação
  public static create(props: PromotionProps): Promotion {
    if (props.title.trim().length < 5) {
      throw new InvalidPromotionError("O título da promoção é muito curto.");
    }

    if (!props.url.startsWith("http")) {
      throw new InvalidPromotionError("A URL da promoção é inválida.");
    }

    return new Promotion(props);
  }

  // Getters para acesso aos dados
  get id() { return this._id; }
  get title() { return this._title; }
  get url() { return this._url; }
  get store() { return this._store; }
  get price() { return this._price; }
  get originalId() { return this._originalId; }

  // Comportamento: Uma promoção pode ter seu link atualizado (ex: substituído pelo link de afiliado)
  public updateToAffiliateLink(newUrl: string): void {
    if (!newUrl.startsWith("http")) {
      throw new InvalidPromotionError("A nova URL de afiliado é inválida.");
    }
    this._url = newUrl;
  }

  // Comportamento: Calcular a porcentagem de desconto
  public getDiscountPercentage(): number {
    if (!this._originalPrice || this._originalPrice.value === 0) return 0;
    
    const discount = this._originalPrice.value - this._price.value;
    if (discount <= 0) return 0;

    return Math.round((discount / this._originalPrice.value) * 100);
  }
}