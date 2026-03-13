import { notFound } from "next/navigation";
import ImagesGallery from "@/components/pages/single item/ImagesGallery";
import ProductInformations from "@/components/pages/single item/ProductInformations";
import ProductsTab from "@/components/pages/single item/ProductsTab";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import User from "@/models/User";
import mongoose from "mongoose";
import { ProductInterface } from "@/types";
import RelatedProducts from "@/components/pages/single item/Relatedproducts";

export interface ItemOwner {
  id: string;
  username: string | null;
  displayName: string;
  city: string | null;
  country: { code: string; label: string } | null;
  memberSince: string | null;
}

async function getItem(id: string): Promise<{
  item: ProductInterface;
  owner: ItemOwner | null;
  related: ProductInterface[];
} | null> {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;

  await connectDB();

  const raw = await Item.findById(id).lean();
  if (!raw) return null;
  // JSON round-trip: converts ObjectId→string, Date→ISO string, strips toJSON methods
  const item = JSON.parse(JSON.stringify(raw)) as any;

  // Owner
  let owner: ItemOwner | null = null;
  if (item.userId) {
    const u = (await User.findById(item.userId)
      .select("username profile.name profile.city profile.country createdAt")
      .lean()) as any;
    if (u) {
      owner = {
        id: String(u._id),
        username: u.username ?? null,
        displayName: u.profile?.name ?? u.username ?? "Membre",
        city: u.profile?.city ?? null,
        country: u.profile?.country ?? null,
        memberSince: u.createdAt ? new Date(u.createdAt).toISOString() : null,
      };
    }
  }

  // Related — same category first, fill with latest if not enough
  let related: any[] = [];
  if (item.category) {
    related = await Item.find({
      _id: { $ne: item._id },
      status: "active",
      category: item.category,
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();
    related = JSON.parse(JSON.stringify(related));

    if (related.length < 4) {
      const toObjectId = (v: any) =>
        mongoose.Types.ObjectId.isValid(String(v)) ? new mongoose.Types.ObjectId(String(v)) : null;
      const exclude = [item._id, ...related.map((r: any) => r._id)].map(toObjectId).filter(Boolean);
      const extras = await Item.find({
        _id: { $nin: exclude },
        status: "active",
      })
        .sort({ createdAt: -1 })
        .limit(4 - related.length)
        .lean();
      const merged = [...related, ...extras];
      // Deduplicate by _id in case a doc appears in both queries
      const seen = new Set<string>();
      const deduped = merged.filter((r: any) => {
        const key = String(r._id);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      related = JSON.parse(JSON.stringify(deduped));
    }
  } else {
    const relatedRaw = await Item.find({ _id: { $ne: item._id }, status: "active" })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();
    related = JSON.parse(JSON.stringify(relatedRaw));
  }

  return { item: item as ProductInterface, owner, related: related as ProductInterface[] };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getItem(id);

  if (!result) notFound();

  const { item, owner, related } = result;

  return (
    <div className="w-full flex flex-col items-center p-4 md:p-8 gap-6 bg-background min-h-screen">
      {/* Breadcrumb */}
      <div className="w-full max-w-[86rem]">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Accueil</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/auctions">{item.category ?? "Enchères"}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="line-clamp-1 max-w-[200px]">{item.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Main layout */}
      <div className="w-full max-w-[86rem] flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-[62%] flex flex-col gap-4">
          <ImagesGallery imageUrls={item.imageUrls} title={item.title} />
          <ProductsTab description={item.description} bidHistory={item.bidHistory} />
        </div>
        <div className="w-full lg:w-[38%]">
          <div className="lg:sticky lg:top-8">
            <ProductInformations item={item} owner={owner} />
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="w-full max-w-[86rem]">
          <RelatedProducts items={related} currentCategory={item.category} />
        </div>
      )}
    </div>
  );
}
