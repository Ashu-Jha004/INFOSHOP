<?php

namespace App\Observers;

use App\Models\SaleItem;
use App\Models\ProductStock;
use App\Models\Product;
use App\Models\QuantityAdjustment;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class SaleItemObserver
{
    /**
     * Handle the SaleItem "created" event.
     */
    public function created(SaleItem $saleItem): void
    {
        if ($saleItem->item_type === 'charge' || !$saleItem->product_id) {
            return;
        }

        $product = Product::find($saleItem->product_id);
        if ($product && $product->is_stock_managed) {
            $sale = $saleItem->sale;
            if (!$sale) {
                return;
            }

            $productStock = ProductStock::where('store_id', $sale->store_id)
                ->where('batch_id', $saleItem->batch_id)
                ->first();

            if ($productStock) {
                $previousQuantity = $productStock->quantity;
                $quantityToChange = $saleItem->quantity + ($saleItem->free_quantity ?? 0);

                $reason = "";
                if ($sale->sale_type === 'return') {
                    $productStock->quantity += $quantityToChange;
                    $reason = "Sale Return: " . ($sale->sale_prefix ?? 'S') . "/" . $sale->invoice_number;
                } else {
                    $productStock->quantity -= $quantityToChange;
                    if ($productStock->quantity < 0) {
                        $productStock->quantity = 0;
                    }
                    $reason = "Sale: " . ($sale->sale_prefix ?? 'S') . "/" . $sale->invoice_number;
                }

                $productStock->save();

                // Log the adjustment
                QuantityAdjustment::create([
                    'batch_id' => $saleItem->batch_id,
                    'stock_id' => $productStock->id,
                    'previous_quantity' => $previousQuantity,
                    'adjusted_quantity' => $productStock->quantity,
                    'reason' => $reason,
                    'created_by' => Auth::id() ?? $sale->created_by,
                ]);
            }
        }
    }

    /**
     * Handle the SaleItem "deleted" event.
     */
    public function deleted(SaleItem $saleItem): void
    {
        if ($saleItem->item_type === 'charge' || !$saleItem->product_id) {
            return;
        }

        $product = Product::find($saleItem->product_id);
        if ($product && $product->is_stock_managed) {
            $sale = $saleItem->sale;
            if (!$sale) {
                return;
            }

            $productStock = ProductStock::where('store_id', $sale->store_id)
                ->where('batch_id', $saleItem->batch_id)
                ->first();

            if ($productStock) {
                $previousQuantity = $productStock->quantity;
                $quantityToChange = $saleItem->quantity + ($saleItem->free_quantity ?? 0);

                $reason = "";
                if ($sale->sale_type === 'return') {
                    $productStock->quantity -= $quantityToChange;
                    if ($productStock->quantity < 0) {
                        $productStock->quantity = 0;
                    }
                    $reason = "Sale Return Deleted: " . ($sale->sale_prefix ?? 'S') . "/" . $sale->invoice_number;
                } else {
                    $productStock->quantity += $quantityToChange;
                    $reason = "Sale Deleted/Edited: " . ($sale->sale_prefix ?? 'S') . "/" . $sale->invoice_number;
                }

                $productStock->save();

                // Log the adjustment
                QuantityAdjustment::create([
                    'batch_id' => $saleItem->batch_id,
                    'stock_id' => $productStock->id,
                    'previous_quantity' => $previousQuantity,
                    'adjusted_quantity' => $productStock->quantity,
                    'reason' => $reason,
                    'created_by' => Auth::id() ?? $sale->created_by,
                ]);
            }
        }
    }
}
