import { Controller, Get, Inject, OnModuleInit, Query } from '@nestjs/common';
import { Observable } from 'rxjs';
import { ClientGrpc } from '@nestjs/microservices/interfaces/client-grpc.interface';
import { lastValueFrom } from 'rxjs';

interface InventoryService {
  checkStock(data: { productId: string }): Observable<any>;
}

@Controller('order')
export class AppController implements OnModuleInit {
  private InventoryService!: InventoryService;

  constructor(@Inject('INVENTORY_PACKAGE') private client: ClientGrpc) {}

  onModuleInit() {
    this.InventoryService =
      this.client.getService<InventoryService>('InventoryService');
  }

  @Get('check-item')
  async checkItem(@Query('pid') pid: string) {
    const stockStatus = await lastValueFrom(
      this.InventoryService.checkStock({ productId: pid }),
    );

    if (stockStatus.inStock) {
      return {
        status: 'Available',
        quantity: stockStatus.availableQuantity,
      };
    }
    return { status: 'Not Available' };
  }
}
