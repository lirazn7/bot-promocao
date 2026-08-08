import { Promotion } from '../../core/domain/entities/Promotion';

export interface INotifierService {
  send(promotion: Promotion): Promise<void>;
}