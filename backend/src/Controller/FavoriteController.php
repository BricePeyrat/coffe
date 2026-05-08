<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Favorite;
use App\Entity\User;
use App\Http\JsonRequestParser;
use App\Repository\FavoriteRepository;
use App\Repository\ProductRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/favorites')]
class FavoriteController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly FavoriteRepository $favoriteRepository,
        private readonly ProductRepository $productRepository,
    ) {}

    #[Route('', name: 'api_favorite_list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();
        $favorites = $this->favoriteRepository->findByUserWithProduct($user);

        return $this->json([
            'favorites' => array_map(fn (Favorite $f) => $this->serialize($f), $favorites),
        ]);
    }

    #[Route('', name: 'api_favorite_add', methods: ['POST'])]
    public function add(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $data = JsonRequestParser::decode($request);
        $productId = $data['productId'] ?? null;
        if (!is_int($productId) && !ctype_digit((string) $productId)) {
            return $this->json(['error' => 'productId is required (int)'], Response::HTTP_BAD_REQUEST);
        }
        $productId = (int) $productId;

        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        $existing = $this->favoriteRepository->findByUserAndProduct($user, $product);
        if ($existing) {
            return $this->json(['favorite' => $this->serialize($existing), 'created' => false]);
        }

        $favorite = (new Favorite())->setUser($user)->setProduct($product);
        $this->em->persist($favorite);
        $this->em->flush();

        return $this->json(
            ['favorite' => $this->serialize($favorite), 'created' => true],
            Response::HTTP_CREATED
        );
    }

    #[Route('/{productId}', name: 'api_favorite_remove', methods: ['DELETE'], requirements: ['productId' => '\d+'])]
    public function remove(int $productId): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $product = $this->productRepository->find($productId);
        if (!$product) {
            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        }

        $existing = $this->favoriteRepository->findByUserAndProduct($user, $product);
        if ($existing) {
            $this->em->remove($existing);
            $this->em->flush();
        }
        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[Route('/merge', name: 'api_favorite_merge', methods: ['POST'])]
    public function merge(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $data = JsonRequestParser::decode($request);
        $rawIds = $data['productIds'] ?? null;
        if (!is_array($rawIds)) {
            return $this->json(['error' => 'productIds must be an array of integers'], Response::HTTP_BAD_REQUEST);
        }

        $productIds = [];
        foreach ($rawIds as $id) {
            if (is_int($id)) {
                $productIds[] = $id;
            } elseif (is_string($id) && ctype_digit($id)) {
                $productIds[] = (int) $id;
            }
        }
        $productIds = array_values(array_unique($productIds));

        if (!empty($productIds)) {
            $existingIds = $this->favoriteRepository->findExistingProductIdsForUser($user, $productIds);
            $missingIds = array_diff($productIds, $existingIds);

            foreach ($missingIds as $pid) {
                $product = $this->productRepository->find($pid);
                if (!$product) {
                    continue;
                }
                $favorite = (new Favorite())->setUser($user)->setProduct($product);
                $this->em->persist($favorite);
            }

            if (!empty($missingIds)) {
                $this->em->flush();
            }
        }

        $favorites = $this->favoriteRepository->findByUserWithProduct($user);
        return $this->json([
            'favorites' => array_map(fn (Favorite $f) => $this->serialize($f), $favorites),
        ]);
    }

    private function serialize(Favorite $favorite): array
    {
        $p = $favorite->getProduct();
        return [
            'id' => $favorite->getId(),
            'productId' => $p?->getId(),
            'createdAt' => $favorite->getCreatedAt()?->format('c'),
            'product' => $p ? [
                'id' => $p->getId(),
                'name' => $p->getName(),
                'slug' => $p->getSlug(),
                'sku' => $p->getSku(),
                'basePrice' => $p->getBasePrice(),
                'images' => $p->getImages(),
                'type' => $p->getType(),
            ] : null,
        ];
    }
}
