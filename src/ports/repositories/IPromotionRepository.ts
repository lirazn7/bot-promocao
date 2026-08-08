import { Promotion } from '../../core/domain/entities/Promotion';

export interface IPromotionRepository {
  existsByUrl(url: string): Promise<boolean>;
  save(promotion: Promotion): Promise<void>;
}