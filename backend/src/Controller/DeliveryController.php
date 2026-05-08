<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\PickupLocation;
use App\Repository\PickupLocationRepository;
use App\Service\MondialRelayService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/delivery')]
class DeliveryController extends AbstractController
{
    public function __construct(
        private MondialRelayService $mondialRelay,
        private EntityManagerInterface $em,
        private PickupLocationRepository $pickupLocationRepository,
    ) {}

    #[Route('/pickup-points', name: 'delivery_pickup_points', methods: ['POST'])]
    public function searchPickupPoints(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $zipCode = $data['zipCode'] ?? null;
        $country = $data['country'] ?? 'FR';

        if (!$zipCode || !preg_match('/^\d{5}$/', $zipCode)) {
            return $this->json(['error' => 'Code postal invalide'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $points = $this->mondialRelay->searchPickupPoints($zipCode, $country);
            return $this->json(['pickupPoints' => $points]);
        } catch (\RuntimeException $e) {
            return $this->json(
                ['error' => $e->getMessage()],
                Response::HTTP_SERVICE_UNAVAILABLE
            );
        }
    }

    #[Route('/generate-label/{id}', name: 'delivery_generate_label', methods: ['POST'])]
    public function generateLabel(int $id, Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $order = $this->em->getRepository(Order::class)->find($id);
        if (!$order) {
            return $this->json(['error' => 'Commande introuvable'], Response::HTTP_NOT_FOUND);
        }

        if ($order->getDeliveryType() !== 'mondial_relay') {
            return $this->json(['error' => 'Cette commande n\'utilise pas Mondial Relay'], Response::HTTP_BAD_REQUEST);
        }

        $data = json_decode($request->getContent(), true);
        $weightGrams = (int) ($data['weightGrams'] ?? 500);

        try {
            $result = $this->mondialRelay->generateLabel($order, $weightGrams);

            $order->setTrackingNumber($result['trackingNumber']);
            $order->setDeliveryStatus('label_generated');

            // Download and store the label PDF
            if (!empty($result['labelUrl'])) {
                $pdfContent = $this->mondialRelay->downloadLabel($result['labelUrl']);
                $labelDir = $this->getParameter('kernel.project_dir') . '/var/labels';
                if (!is_dir($labelDir)) {
                    mkdir($labelDir, 0775, true);
                }
                $labelPath = $labelDir . '/order-' . $order->getId() . '.pdf';
                file_put_contents($labelPath, $pdfContent);
                $order->setShippingLabelPath('labels/order-' . $order->getId() . '.pdf');
            }

            $this->em->flush();

            return $this->json([
                'trackingNumber' => $result['trackingNumber'],
                'labelUrl' => $result['labelUrl'],
                'deliveryStatus' => $order->getDeliveryStatus(),
            ]);
        } catch (\RuntimeException $e) {
            return $this->json(
                ['error' => $e->getMessage()],
                Response::HTTP_SERVICE_UNAVAILABLE
            );
        }
    }

    #[Route('/pickup-locations', name: 'delivery_pickup_locations', methods: ['GET'])]
    public function listPickupLocations(): JsonResponse
    {
        $locations = $this->pickupLocationRepository->findActive();

        $data = array_map(fn(PickupLocation $loc) => [
            'id' => $loc->getId(),
            'name' => $loc->getName(),
            'address' => $loc->getAddress(),
            'zipCode' => $loc->getZipCode(),
            'city' => $loc->getCity(),
            'phone' => $loc->getPhone(),
            'isOwnShop' => $loc->isOwnShop(),
            'openingHours' => $loc->getOpeningHours(),
            'googleMapsUrl' => $loc->getGoogleMapsUrl(),
        ], $locations);

        return $this->json(['pickupLocations' => $data]);
    }

    #[Route('/tracking/{id}', name: 'delivery_tracking', methods: ['GET'])]
    public function getTracking(int $id): JsonResponse
    {
        $order = $this->em->getRepository(Order::class)->find($id);
        if (!$order) {
            return $this->json(['error' => 'Commande introuvable'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'orderNumber' => $order->getOrderNumber(),
            'deliveryType' => $order->getDeliveryType(),
            'deliveryStatus' => $order->getDeliveryStatus(),
            'trackingNumber' => $order->getTrackingNumber(),
            'pickupPoint' => $order->getPickupPointId() ? [
                'id' => $order->getPickupPointId(),
                'name' => $order->getPickupPointName(),
                'address' => $order->getPickupPointAddress(),
                'city' => $order->getPickupPointCity(),
                'zipCode' => $order->getPickupPointZipCode(),
            ] : null,
        ]);
    }
}
