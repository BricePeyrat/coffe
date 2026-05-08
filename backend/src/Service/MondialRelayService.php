<?php

namespace App\Service;

use App\Entity\Order;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class MondialRelayService
{
    private const WSDL_URL = 'https://api.mondialrelay.com/Web_Services.asmx?WSDL';

    public function __construct(
        private string $codeEnseigne,
        private string $privateKey,
        private string $codeMarque,
        private string $shopName,
        private string $shopAddress,
        private string $shopCity,
        private string $shopZipCode,
        private string $shopCountry,
        private string $shopPhone,
        private string $shopEmail,
        private HttpClientInterface $httpClient,
        private LoggerInterface $logger,
        private string $appEnv = 'prod',
    ) {}

    /**
     * Search pickup points by postal code
     * @return array<array{id: string, name: string, address: string, city: string, zipCode: string, country: string, lat: ?float, lng: ?float, openingHours: string[]}>
     */
    public function searchPickupPoints(string $zipCode, string $country = 'FR'): array
    {
        if ($this->appEnv === 'dev') {
            return $this->getMockPickupPoints($zipCode);
        }

        try {
            $client = new \SoapClient(self::WSDL_URL, [
                'connection_timeout' => 5,
                'trace' => false,
            ]);

            $params = [
                'Enseigne' => $this->codeEnseigne,
                'Pays' => strtoupper($country),
                'Ville' => '',
                'CP' => $zipCode,
                'Taille' => '',
                'Poids' => '',
                'Action' => '24R',
                'DelaiEnvoi' => '0',
                'RayonRecherche' => '75',
                'TypeActivite' => '',
                'NACE' => '',
                'NombreResultats' => '10',
            ];

            $params['Security'] = $this->computeSecurityKey($params);
            $response = $client->WSI2_RecherchePointRelais($params);

            if (!isset($response->WSI2_RecherchePointRelaisResult)) {
                return [];
            }

            $result = $response->WSI2_RecherchePointRelaisResult;
            if ($result->STAT !== '0') {
                $this->logger->warning('Mondial Relay search error', ['stat' => $result->STAT]);
                return [];
            }

            $points = [];
            if (isset($result->PointsRelais->PointRelais_Details)) {
                $relays = is_array($result->PointsRelais->PointRelais_Details)
                    ? $result->PointsRelais->PointRelais_Details
                    : [$result->PointsRelais->PointRelais_Details];

                foreach ($relays as $relay) {
                    $points[] = [
                        'id' => trim($relay->Num ?? ''),
                        'name' => trim($relay->LgAdr1 ?? ''),
                        'address' => trim(($relay->LgAdr3 ?? '') . ' ' . ($relay->LgAdr4 ?? '')),
                        'city' => trim($relay->Ville ?? ''),
                        'zipCode' => trim($relay->CP ?? ''),
                        'country' => trim($relay->Pays ?? $country),
                        'lat' => $this->parseCoordinate($relay->Latitude ?? ''),
                        'lng' => $this->parseCoordinate($relay->Longitude ?? ''),
                        'openingHours' => $this->parseOpeningHours($relay),
                    ];
                }
            }

            return $points;
        } catch (\SoapFault $e) {
            $this->logger->error('Mondial Relay SOAP error', ['error' => $e->getMessage()]);
            throw new \RuntimeException('Service Mondial Relay indisponible');
        }
    }

    /**
     * Generate a shipping label for an order
     * @return array{trackingNumber: string, labelUrl: string}
     */
    public function generateLabel(Order $order, int $weightGrams): array
    {
        if ($this->appEnv === 'dev') {
            return $this->generateMockLabel($order);
        }

        $user = $order->getUser();
        $destName = $user ? $user->getFullName() : 'Client';
        $destEmail = $user ? $user->getEmail() : '';
        $destPhone = $user ? ($user->getPhone() ?? '') : '';

        try {
            $client = new \SoapClient(self::WSDL_URL, [
                'connection_timeout' => 10,
                'trace' => false,
            ]);

            $params = [
                'Enseigne' => $this->codeEnseigne,
                'ModeCol' => 'CCC',
                'ModeLiv' => '24R',
                'NDossier' => $order->getOrderNumber(),
                'NClient' => (string) ($order->getUser()?->getId() ?? '0'),
                'Expe_Langage' => 'FR',
                'Expe_Ad1' => $this->shopName,
                'Expe_Ad3' => $this->shopAddress,
                'Expe_Ville' => $this->shopCity,
                'Expe_CP' => $this->shopZipCode,
                'Expe_Pays' => $this->shopCountry,
                'Expe_Tel1' => $this->shopPhone,
                'Expe_Mail' => $this->shopEmail,
                'Dest_Langage' => 'FR',
                'Dest_Ad1' => $destName,
                'Dest_Ad3' => $order->getPickupPointAddress() ?? '',
                'Dest_Ville' => $order->getPickupPointCity() ?? '',
                'Dest_CP' => $order->getPickupPointZipCode() ?? '',
                'Dest_Pays' => 'FR',
                'Dest_Tel1' => $destPhone,
                'Dest_Mail' => $destEmail,
                'Poids' => (string) $weightGrams,
                'NbColis' => '1',
                'CRT_Valeur' => '0',
                'LIV_Rel_Pays' => 'FR',
                'LIV_Rel' => $order->getPickupPointId() ?? '',
            ];

            $params['Security'] = $this->computeSecurityKey($params);
            $response = $client->WSI2_CreationEtiquette($params);

            $result = $response->WSI2_CreationEtiquetteResult ?? null;
            if (!$result || $result->STAT !== '0') {
                throw new \RuntimeException('Mondial Relay label error: STAT=' . ($result->STAT ?? 'unknown'));
            }

            return [
                'trackingNumber' => trim($result->ExpeditionNum ?? ''),
                'labelUrl' => trim($result->URL_Etiquette ?? ''),
            ];
        } catch (\SoapFault $e) {
            $this->logger->error('Mondial Relay label SOAP error', ['error' => $e->getMessage()]);
            throw new \RuntimeException('Service Mondial Relay indisponible');
        }
    }

    /**
     * Download the PDF label and return its content
     */
    public function downloadLabel(string $labelUrl): string
    {
        $response = $this->httpClient->request('GET', $labelUrl);
        return $response->getContent();
    }

    /**
     * Track a shipment by tracking number
     * @return 'picked_up'|'returned'|'in_transit'
     */
    public function trackShipment(string $trackingNumber, string $country = 'FR'): string
    {
        if ($this->appEnv === 'dev') {
            return 'picked_up';
        }

        try {
            $client = new \SoapClient(self::WSDL_URL, [
                'connection_timeout' => 10,
                'trace' => false,
            ]);

            $params = [
                'Enseigne' => $this->codeEnseigne,
                'Expedition' => $trackingNumber,
                'Langue' => 'FR',
            ];
            $params['Security'] = $this->computeSecurityKey($params);

            $response = $client->WSI2_TracingColisDetaille($params);
            $result = $response->WSI2_TracingColisDetailleResult ?? null;

            if (!$result || ($result->STAT ?? '') !== '0') {
                return 'in_transit';
            }

            // Check the latest event code
            $events = $result->Tracing->ret_WSI2_sub_TracingColisDetaille ?? [];
            if (!is_array($events)) {
                $events = [$events];
            }

            foreach (array_reverse($events) as $event) {
                $code = $event->Libelle_Evt ?? '';
                if (in_array($code, ['80', '81'])) {
                    return 'picked_up';
                }
                if ($code === '97') {
                    return 'returned';
                }
            }

            return 'in_transit';
        } catch (\SoapFault $e) {
            $this->logger->error('Mondial Relay tracking error', ['error' => $e->getMessage()]);
            return 'in_transit';
        }
    }

    private function computeSecurityKey(array $params): string
    {
        $concat = implode('', $params) . trim($this->privateKey);
        return strtoupper(md5($concat));
    }

    private function parseCoordinate(string $value): ?float
    {
        if (empty($value)) {
            return null;
        }
        return (float) str_replace(',', '.', $value);
    }

    private function parseOpeningHours(object $relay): array
    {
        $hours = [];
        $days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        foreach ($days as $i => $day) {
            $num = str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT);
            $field = "Horaires_Jour{$num}";
            if (isset($relay->$field)) {
                $hours[$day] = trim($relay->$field->string ?? (string) $relay->$field);
            }
        }
        return $hours;
    }

    private function getMockPickupPoints(string $zipCode): array
    {
        return [
            [
                'id' => 'MOCK001',
                'name' => 'Point Relais Test 1',
                'address' => '12 Rue de la Paix',
                'city' => 'Paris',
                'zipCode' => $zipCode,
                'country' => 'FR',
                'lat' => 48.8566,
                'lng' => 2.3522,
                'openingHours' => ['Lundi' => '09:00-19:00', 'Mardi' => '09:00-19:00'],
            ],
            [
                'id' => 'MOCK002',
                'name' => 'Point Relais Test 2',
                'address' => '5 Avenue des Champs',
                'city' => 'Paris',
                'zipCode' => $zipCode,
                'country' => 'FR',
                'lat' => 48.8606,
                'lng' => 2.3376,
                'openingHours' => ['Lundi' => '08:00-20:00', 'Mardi' => '08:00-20:00'],
            ],
        ];
    }

    private function generateMockLabel(Order $order): array
    {
        return [
            'trackingNumber' => 'DEV-MOCK-' . $order->getId(),
            'labelUrl' => 'https://mock.mondial-relay.dev/label.pdf',
        ];
    }
}
