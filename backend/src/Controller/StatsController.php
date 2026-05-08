<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin/stats')]
class StatsController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
    ) {}

    #[Route('/multichannel', name: 'admin_stats_multichannel', methods: ['GET'])]
    public function multichannel(Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $conn = $this->em->getConnection();

        // Revenue by source
        $revenueBySource = $conn->fetchAllAssociative('
            SELECT
                source,
                COUNT(*) as order_count,
                COALESCE(SUM(CAST(total_amount AS DECIMAL(10,2))), 0) as total_revenue,
                COALESCE(AVG(CAST(total_amount AS DECIMAL(10,2))), 0) as avg_order_value
            FROM "order"
            WHERE status NOT IN (\'cancelled\', \'refunded\')
            GROUP BY source
        ');

        // Customers by channel
        $customersByChannel = $conn->fetchAllAssociative('
            SELECT
                channel,
                COUNT(*) as customer_count
            FROM "user"
            WHERE channel IS NOT NULL
            GROUP BY channel
        ');

        // Top products across all channels
        $topProducts = $conn->fetchAllAssociative('
            SELECT
                oi.product_name,
                o.source,
                SUM(oi.quantity) as total_qty,
                SUM(CAST(oi.subtotal AS DECIMAL(10,2))) as total_revenue
            FROM order_item oi
            JOIN "order" o ON oi.order_id = o.id
            WHERE o.status NOT IN (\'cancelled\', \'refunded\')
            GROUP BY oi.product_name, o.source
            ORDER BY total_qty DESC
            LIMIT 20
        ');

        // Monthly revenue by source (last 12 months)
        $monthlyBySource = $conn->fetchAllAssociative("
            SELECT
                TO_CHAR(created_at, 'YYYY-MM') as month,
                source,
                COUNT(*) as order_count,
                COALESCE(SUM(CAST(total_amount AS DECIMAL(10,2))), 0) as revenue
            FROM \"order\"
            WHERE status NOT IN ('cancelled', 'refunded')
                AND created_at >= NOW() - INTERVAL '12 months'
            GROUP BY month, source
            ORDER BY month ASC
        ");

        // Delivery type distribution
        $deliveryTypes = $conn->fetchAllAssociative("
            SELECT
                delivery_type,
                COUNT(*) as order_count
            FROM \"order\"
            WHERE status NOT IN ('cancelled', 'refunded')
            GROUP BY delivery_type
        ");

        // Summary totals
        $webRevenue = 0;
        $caisseRevenue = 0;
        $webOrders = 0;
        $caisseOrders = 0;
        foreach ($revenueBySource as $row) {
            if ($row['source'] === 'web') {
                $webRevenue = (float) $row['total_revenue'];
                $webOrders = (int) $row['order_count'];
            } elseif ($row['source'] === 'shopcaisse') {
                $caisseRevenue = (float) $row['total_revenue'];
                $caisseOrders = (int) $row['order_count'];
            }
        }

        $webCustomers = 0;
        $caisseCustomers = 0;
        foreach ($customersByChannel as $row) {
            if ($row['channel'] === 'web') {
                $webCustomers = (int) $row['customer_count'];
            } elseif ($row['channel'] === 'shopcaisse') {
                $caisseCustomers = (int) $row['customer_count'];
            }
        }

        return $this->json([
            'summary' => [
                'web' => [
                    'revenue' => $webRevenue,
                    'orders' => $webOrders,
                    'customers' => $webCustomers,
                ],
                'caisse' => [
                    'revenue' => $caisseRevenue,
                    'orders' => $caisseOrders,
                    'customers' => $caisseCustomers,
                ],
                'total' => [
                    'revenue' => $webRevenue + $caisseRevenue,
                    'orders' => $webOrders + $caisseOrders,
                    'customers' => $webCustomers + $caisseCustomers,
                ],
            ],
            'revenueBySource' => $revenueBySource,
            'customersByChannel' => $customersByChannel,
            'topProducts' => $topProducts,
            'monthlyBySource' => $monthlyBySource,
            'deliveryTypes' => $deliveryTypes,
        ]);
    }
}
