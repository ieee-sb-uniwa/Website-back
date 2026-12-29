import { EventThumbnailPreview as EventThumbnailPreview_c000cc621b81a8cd0b376f349df58fdb } from '@/components/EventImagesPreview'
import { EventGalleryPreview as EventGalleryPreview_c000cc621b81a8cd0b376f349df58fdb } from '@/components/EventImagesPreview'
import { KeywordsField as KeywordsField_f74c7871d945d441473444675f57acc2 } from '@/components/KeywordsField'
import { WallpaperPreview as WallpaperPreview_ea64de814f6fb091fd8cdc8e787e6319 } from '@/components/PathImagePreview'
import { LogoPreview as LogoPreview_ea64de814f6fb091fd8cdc8e787e6319 } from '@/components/PathImagePreview'
import { SgSelectField as SgSelectField_0af80e74271dd8fcc650e3925adb5de3 } from '@/components/SgSelectField'
import { PhotoPreview as PhotoPreview_ea64de814f6fb091fd8cdc8e787e6319 } from '@/components/PathImagePreview'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'
import { S3ClientUploadHandler as S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24 } from '@payloadcms/storage-s3/client'

/** @type import('payload').ImportMap */
export const importMap = {
  "@/components/EventImagesPreview#EventThumbnailPreview": EventThumbnailPreview_c000cc621b81a8cd0b376f349df58fdb,
  "@/components/EventImagesPreview#EventGalleryPreview": EventGalleryPreview_c000cc621b81a8cd0b376f349df58fdb,
  "@/components/KeywordsField#KeywordsField": KeywordsField_f74c7871d945d441473444675f57acc2,
  "@/components/PathImagePreview#WallpaperPreview": WallpaperPreview_ea64de814f6fb091fd8cdc8e787e6319,
  "@/components/PathImagePreview#LogoPreview": LogoPreview_ea64de814f6fb091fd8cdc8e787e6319,
  "@/components/SgSelectField#SgSelectField": SgSelectField_0af80e74271dd8fcc650e3925adb5de3,
  "@/components/PathImagePreview#PhotoPreview": PhotoPreview_ea64de814f6fb091fd8cdc8e787e6319,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1,
  "@payloadcms/storage-s3/client#S3ClientUploadHandler": S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24
}
