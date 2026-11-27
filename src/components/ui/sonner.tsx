import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-5 text-dino" />,
        info: <InfoIcon className="size-5" />,
        warning: <TriangleAlertIcon className="size-5" />,
        error: <OctagonXIcon className="size-5 text-rojo" />,
        loading: <Loader2Icon className="size-5 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            '!rounded-[20px] !border-[3px] !border-tinta !shadow-[0_5px_0_0_#151837] !font-sans !text-base !bg-white !text-tinta',
          title: '!font-semibold',
          actionButton:
            '!h-9 !rounded-full !border-[3px] !border-tinta !bg-amarillo !px-3 !font-display !text-sm !text-tinta',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
