import { Alert, Card } from "@/shared/ui/ui";
import { attributeLabel } from "@/features/catalog/attributes";
import { listAdminBrands, listAdminCategories } from "../api";
import { adminErrorMessage } from "../reviews";
import type { AdminCategory } from "../taxonomy";
import { deleteBrand, deleteCategory } from "../taxonomy-actions";
import { BrandForm, CategoryForm, DeleteForm } from "./taxonomy-forms";

function CategoryRow({ category, roots, hasChildren }: { category: AdminCategory; roots: AdminCategory[]; hasChildren: boolean }) {
  const attributes = category.attributeDefinitions.map((definition) => `${attributeLabel(definition.key)}${definition.required ? "*" : ""}: ${definition.values.join(", ")}`);
  return (
    <details className="group px-3 py-3 text-sm">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 basis-56">
          <span className="block font-medium text-zinc-900">{category.name}</span>
          <span className="block text-xs text-zinc-500">
            /{category.slug}
            {attributes.length > 0 && ` · ${attributes.join(" · ")}`}
          </span>
        </span>
        <span className="text-brand group-open:hidden">Sửa</span>
      </summary>
      <div className="mt-3 space-y-4 border-t border-zinc-100 pt-3">
        <CategoryForm category={category} parents={roots} hasChildren={hasChildren} />
        <DeleteForm
          action={deleteCategory}
          idField="categoryId"
          id={category.id}
          version={category.version}
          question={`Xoá danh mục “${category.name}”? Chỉ xoá được khi không còn danh mục con hay sản phẩm nào dùng.`}
        />
      </div>
    </details>
  );
}

export async function CategoryManager() {
  const result = await listAdminCategories();
  if (!result.ok) return <Alert tone="error">{adminErrorMessage(result)}</Alert>;
  const roots = result.data.filter((category) => !category.parentId);
  const childrenOf = (id: string) => result.data.filter((category) => category.parentId === id);
  // shortcut: lists two levels like the public menus, so a third-level category made through the API is not shown; recurse if the tree ever gets deeper.

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-zinc-900">Danh mục</h1>
      <Card title="Thêm danh mục" description="Danh mục gốc dùng để nhóm (Thời trang, Điện tử…); người bán đăng sản phẩm vào danh mục con.">
        <CategoryForm parents={roots} />
      </Card>
      {roots.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-600">Chưa có danh mục nào. Người bán cần danh mục để đăng sản phẩm.</p>
      ) : (
        <ul className="space-y-3">
          {roots.map((root) => (
            <li key={root.id} className="rounded border border-zinc-200 bg-white">
              <CategoryRow category={root} roots={roots} hasChildren={childrenOf(root.id).length > 0} />
              {childrenOf(root.id).length > 0 && (
                <ul className="divide-y divide-zinc-100 border-t border-zinc-100 pl-4">
                  {childrenOf(root.id).map((child) => (
                    <li key={child.id}>
                      <CategoryRow category={child} roots={roots} hasChildren={childrenOf(child.id).length > 0} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export async function BrandManager() {
  const result = await listAdminBrands();
  if (!result.ok) return <Alert tone="error">{adminErrorMessage(result)}</Alert>;
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-zinc-900">Thương hiệu</h1>
      <Card title="Thêm thương hiệu" description="Người bán chọn thương hiệu khi đăng sản phẩm; không bắt buộc.">
        <BrandForm />
      </Card>
      {result.data.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-600">Chưa có thương hiệu nào.</p>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
          {result.data.map((brand) => (
            <li key={brand.id}>
              <details className="group px-3 py-3 text-sm">
                <summary className="flex cursor-pointer list-none items-center gap-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-zinc-900">{brand.name}</span>
                    <span className="block text-xs text-zinc-500">/{brand.slug}</span>
                  </span>
                  <span className="text-brand group-open:hidden">Sửa</span>
                </summary>
                <div className="mt-3 space-y-4 border-t border-zinc-100 pt-3">
                  <BrandForm brand={brand} />
                  <DeleteForm
                    action={deleteBrand}
                    idField="brandId"
                    id={brand.id}
                    version={brand.version}
                    question={`Xoá thương hiệu “${brand.name}”? Chỉ xoá được khi không còn sản phẩm nào dùng.`}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ManagerSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-7 w-32 rounded bg-zinc-200/60" />
      <div className="h-48 rounded-lg bg-white shadow-sm" />
      <div className="h-64 rounded border border-zinc-200 bg-white" />
    </div>
  );
}
