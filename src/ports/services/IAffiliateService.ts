export interface IAffiliateService {
  generateAffiliateLink(url: string): Promise<string>;
}