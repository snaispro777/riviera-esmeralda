import { Transition } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem, CompanySetting } from '@/types';
import FormEvent from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Configuración de Empresa',
        href: '/settings/company',
    },
];

interface CompanyProps {
    company: CompanySetting;
    status?: string;
}

export default function Company({ company }: CompanyProps) {
    const { data, setData, patch, processing, errors, recentlySuccessful } = useForm<CompanySetting>({
        name: company?.name || '',
        businessName: company?.businessName || '',
        ruc: company?.ruc || '',
        ownerName: company?.ownerName || '',
        businessType: company?.businessType || '',
        address: company?.address || '',
        phone: company?.phone || '',
        secondaryPhone: company?.secondaryPhone || '',
        email: company?.email || '',
        receiptPolicies: company?.receiptPolicies || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch('/settings/company', {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Información del Negocio" />

            <h1 className="sr-only">Información del Negocio</h1>

            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Información del Negocio / Empresa"
                        description="Configura los datos del negocio que aparecerán impresos en las boletas electrónicas y documentos."
                    />

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre Comercial</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    placeholder="Ej: RIVIERA ESMERALDA TOUR"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="businessName">Razón Social</Label>
                                <Input
                                    id="businessName"
                                    value={data.businessName}
                                    onChange={(e) => setData('businessName', e.target.value)}
                                    required
                                    placeholder="Ej: RIVIERA ESMERALDA S.A.C."
                                />
                                <InputError message={errors.businessName} />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="ruc">R.U.C. / ID Fiscal</Label>
                                <Input
                                    id="ruc"
                                    value={data.ruc}
                                    onChange={(e) => setData('ruc', e.target.value)}
                                    required
                                    placeholder="Ej: 20601234567"
                                />
                                <InputError message={errors.ruc} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="ownerName">Representante / Propietario</Label>
                                <Input
                                    id="ownerName"
                                    value={data.ownerName}
                                    onChange={(e) => setData('ownerName', e.target.value)}
                                    required
                                    placeholder="Ej: William Daikat Shaatu"
                                />
                                <InputError message={errors.ownerName} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="businessType">Giro / Rubro del Negocio</Label>
                            <Input
                                id="businessType"
                                value={data.businessType}
                                onChange={(e) => setData('businessType', e.target.value)}
                                required
                                placeholder="Ej: Servicios Turísticos y Transporte"
                            />
                            <InputError message={errors.businessType} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">Dirección Fiscal / Principal</Label>
                            <Input
                                id="address"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                required
                                placeholder="Ej: Av. Principal S/N, Tacna - Perú"
                            />
                            <InputError message={errors.address} />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="phone">Teléfono Principal</Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    required
                                    placeholder="Ej: (+51) 929 284 153"
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="secondaryPhone">Teléfono Secundario / Fijo (Opcional)</Label>
                                <Input
                                    id="secondaryPhone"
                                    value={data.secondaryPhone}
                                    onChange={(e) => setData('secondaryPhone', e.target.value)}
                                    placeholder="Ej: (052) 42-1234"
                                />
                                <InputError message={errors.secondaryPhone} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Correo Electrónico de Contacto (Opcional)</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="Ej: contacto@turismo.com"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="receiptPolicies">Políticas del Servicio (Impresas en la Boleta)</Label>
                            <textarea
                                id="receiptPolicies"
                                rows={4}
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={data.receiptPolicies}
                                onChange={(e) => setData('receiptPolicies', e.target.value)}
                                placeholder="Escribe las cláusulas o condiciones que aparecerán en el pie de página del ticket térmico..."
                            />
                            <InputError message={errors.receiptPolicies} />
                        </div>

                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={processing}>
                                Guardar Cambios
                            </Button>

                            <Transition
                                show={recentlySuccessful}
                                enter="transition ease-in-out"
                                enterFrom="opacity-0"
                                leave="transition ease-in-out"
                                leaveTo="opacity-0"
                            >
                                <p className="text-sm text-emerald-600 font-semibold">
                                    ¡Información guardada correctamente!
                                </p>
                            </Transition>
                        </div>
                    </form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
