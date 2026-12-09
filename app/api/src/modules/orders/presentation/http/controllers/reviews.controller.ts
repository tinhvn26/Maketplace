import { Controller, Get, Query, UseFilters } from '@nestjs/common';
import { OrderReviewService } from '../../../application/reviews/order-review.service.js';
import { ProductReviewQuery } from '../dto/orders.requests.js';
import { OrdersExceptionFilter } from '../filters/orders-exception.filter.js';

@Controller('reviews')
@UseFilters(OrdersExceptionFilter)
export class ReviewsController {
  constructor(private readonly reviews: OrderReviewService) {}

  @Get()
  list(@Query() query: ProductReviewQuery) {
    return this.reviews.listForProduct(query.productId, query);
  }
}
