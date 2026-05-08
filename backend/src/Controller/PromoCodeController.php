<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\PromoCode;
use App\Http\JsonRequestParser;
use App\Repository\ProductRepository;
use App\Repository\PromoCodeRepository;
use App\Service\PromoCodeService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/promo-codes')]
class PromoCodeController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly PromoCodeRepository $promoCodes,
        private readonly PromoCodeService $promoService,
        private readonly ProductRepository $productRepository,
    ) {}

    #[Route('/validate', name: 'api_promo_validate', methods: ['POST'])]
    public function validate(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $code = $data['code'] ?? null;
        $subtotal = $data['cartSubtotal'] ?? null;

        if (!is_string($code) || $code === '') {
            return $this->json(['valid' => false, 'error' => 'Code manquant'], Response::HTTP_BAD_REQUEST);
        }
        if (!is_numeric($subtotal) || (float) $subtotal < 0) {
            return $this->json(['valid' => false, 'error' => 'cartSubtotal invalide'], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->promoService->validate((string) $code, (float) $subtotal, $this->getUser());
        return $this->json($result);
    }

    #[Route('', name: 'api_admin_promo_list', methods: ['GET'])]
    public function adminList(): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $codes = $this->promoCodes->findBy([], ['createdAt' => 'DESC']);
        return $this->json([
            'promoCodes' => array_map(fn (PromoCode $p) => $this->serialize($p), $codes),
        ]);
    }

    #[Route('', name: 'api_admin_promo_create', methods: ['POST'])]
    public function adminCreate(Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $data = JsonRequestParser::decode($request);

        if (empty($data['code']) || !is_string($data['code'])) {
            return $this->json(['error' => 'code is required'], Response::HTTP_BAD_REQUEST);
        }
        if (empty($data['type']) || !in_array($data['type'], PromoCode::ALL_TYPES, true)) {
            return $this->json(['error' => 'type is invalid'], Response::HTTP_BAD_REQUEST);
        }

        $promo = new PromoCode();
        $this->applyDataToPromo($promo, $data);

        if ($this->promoCodes->findActiveByCode($promo->getCode())) {
            return $this->json(['error' => 'Ce code existe deja'], Response::HTTP_CONFLICT);
        }

        $this->em->persist($promo);
        $this->em->flush();

        return $this->json($this->serialize($promo), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_admin_promo_update', methods: ['PATCH'], requirements: ['id' => '\d+'])]
    public function adminUpdate(int $id, Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $promo = $this->promoCodes->find($id);
        if (!$promo) {
            return $this->json(['error' => 'Not found'], Response::HTTP_NOT_FOUND);
        }
        $data = JsonRequestParser::decode($request);
        $this->applyDataToPromo($promo, $data);
        $this->em->flush();
        return $this->json($this->serialize($promo));
    }

    #[Route('/{id}', name: 'api_admin_promo_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function adminDelete(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $promo = $this->promoCodes->find($id);
        if (!$promo) {
            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        }
        $this->em->remove($promo);
        $this->em->flush();
        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    private function applyDataToPromo(PromoCode $promo, array $data): void
    {
        if (isset($data['code'])) {
            $promo->setCode((string) $data['code']);
        }
        if (isset($data['type'])) {
            $promo->setType((string) $data['type']);
        }
        if (array_key_exists('value', $data)) {
            $promo->setValue($data['value'] !== null ? (string) $data['value'] : null);
        }
        if (array_key_exists('minCartAmount', $data)) {
            $promo->setMinCartAmount($data['minCartAmount'] !== null ? (string) $data['minCartAmount'] : null);
        }
        if (array_key_exists('freeGiftProductId', $data)) {
            $product = $data['freeGiftProductId'] ? $this->productRepository->find((int) $data['freeGiftProductId']) : null;
            $promo->setFreeGiftProduct($product);
        }
        if (array_key_exists('startsAt', $data)) {
            $promo->setStartsAt($data['startsAt'] ? new \DateTimeImmutable((string) $data['startsAt']) : null);
        }
        if (array_key_exists('expiresAt', $data)) {
            $promo->setExpiresAt($data['expiresAt'] ? new \DateTimeImmutable((string) $data['expiresAt']) : null);
        }
        if (array_key_exists('usageLimit', $data)) {
            $promo->setUsageLimit($data['usageLimit'] !== null ? (int) $data['usageLimit'] : null);
        }
        if (array_key_exists('perUserLimit', $data)) {
            $promo->setPerUserLimit($data['perUserLimit'] !== null ? (int) $data['perUserLimit'] : null);
        }
        if (array_key_exists('isActive', $data)) {
            $promo->setIsActive((bool) $data['isActive']);
        }
    }

    private function serialize(PromoCode $promo): array
    {
        return [
            'id' => $promo->getId(),
            'code' => $promo->getCode(),
            'type' => $promo->getType(),
            'value' => $promo->getValue(),
            'minCartAmount' => $promo->getMinCartAmount(),
            'freeGiftProductId' => $promo->getFreeGiftProduct()?->getId(),
            'startsAt' => $promo->getStartsAt()?->format('c'),
            'expiresAt' => $promo->getExpiresAt()?->format('c'),
            'usageLimit' => $promo->getUsageLimit(),
            'usageCount' => $promo->getUsageCount(),
            'perUserLimit' => $promo->getPerUserLimit(),
            'isActive' => $promo->isActive(),
            'createdAt' => $promo->getCreatedAt()?->format('c'),
        ];
    }
}
