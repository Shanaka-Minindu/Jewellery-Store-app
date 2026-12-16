export type ForUnder = 'MALE' | 'FEMALE' | 'UNISEX'|'GIFTS';

export interface CategoryReqDto {
  title: string;
  forUnder: ForUnder;
}

export interface CategoryResDto {
  id: number;
  title: string;
  forUnder: ForUnder;
  productCount: number;
}

export interface BasicRes{
    id:number,
    message:string
}

