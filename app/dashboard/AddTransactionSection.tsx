// app/dashboard/AddTransactionSection.tsx
"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { addTransaction } from "./actions";
import { toast } from "sonner";
import {
  Utensils,
  Home,
  Car,
  Zap,
  Dumbbell,
  Plane,
  GraduationCap,
  HeartPulse,
  Film,
  ShoppingBag,
  Gift,
  PawPrint,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  HandCoins,
  Coins,
  Tag,
  X,
  ChevronRight,
  Ban,
  Plus,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  type: string;
  color?: string;
}

// Map category names to Lucide icons
function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("pet")) return PawPrint;
  if (lower.includes("food") || lower.includes("dining")) return Utensils;
  if (lower.includes("housing") || lower.includes("rent")) return Home;
  if (lower.includes("transport")) return Car;
  if (lower.includes("utilit")) return Zap;
  if (
    lower.includes("fitness") ||
    lower.includes("gym") ||
    lower.includes("sport")
  )
    return Dumbbell;
  if (lower.includes("travel") || lower.includes("leisure")) return Plane;
  if (lower.includes("education") || lower.includes("professional"))
    return GraduationCap;
  if (lower.includes("medical") || lower.includes("health")) return HeartPulse;
  if (lower.includes("entertainment") || lower.includes("subscription"))
    return Film;
  if (lower.includes("shopping") || lower.includes("personal"))
    return ShoppingBag;
  if (lower.includes("allowance")) return HandCoins;
  if (lower.includes("gift") || lower.includes("donation")) return Gift;
  if (lower.includes("salary") || lower.includes("wage")) return Briefcase;
  if (lower.includes("freelance") || lower.includes("hustle")) return Laptop;
  if (lower.includes("business") || lower.includes("invest")) return TrendingUp;
  if (lower.includes("other income")) return Coins;
  if (lower.includes("misc")) return MoreHorizontal;
  return Tag;
}

const inputClass =
  "w-full rounded-lg bg-sage-50 border border-sage-300/80 px-3 py-2.5 text-sm text-sage-900 placeholder:text-sage-500 focus:outline-none focus:border-matcha-500 focus:ring-1 focus:ring-matcha-500 transition-colors";
const labelClass = "block text-sm font-medium text-sage-700 mb-1.5";
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-matcha-400";

export default function AddTransactionSection({
  categories,
  today,
}: {
  categories: Category[];
  today: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [txType, setTxType] = useState<"expense" | "income">("expense");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredCategories = categories
    .filter((c) => c.type === txType)
    // Keep "Miscellaneous" as the last tile; everything else keeps its order
    .sort(
      (a, b) => Number(/misc/i.test(a.name)) - Number(/misc/i.test(b.name)),
    );

  // Escape closes the category dialog
  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isModalOpen]);

  const handleTypeChange = (newType: "expense" | "income") => {
    setTxType(newType);
    // Clear the category if it belongs to the other type
    if (selectedCategory && selectedCategory.type !== newType) {
      setSelectedCategory(null);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await addTransaction(formData);
      if ("error" in res) {
        // The form keeps what was typed so nothing has to be re-entered
        toast.error(res.error);
        return;
      }
      toast.success("Transaction added");
      form.reset();
      setSelectedCategory(null);
      router.refresh();
    });
  };

  const SelectedIcon = selectedCategory
    ? getCategoryIcon(selectedCategory.name)
    : null;

  return (
    <>
      <section className="rounded-xl border border-sage-200 glass bg-surface/60">
        <header className="flex items-center gap-3 px-5 py-4 border-b border-sage-200">
          <div className="h-9 w-9 shrink-0 rounded-lg bg-sage-200 text-sage-700 flex items-center justify-center">
            <Plus className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-sage-900">
              Add transaction
            </h2>
            <p className="text-xs text-sage-600 mt-0.5">
              Record income or an expense.
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Values the server action reads */}
          <input type="hidden" name="type" value={txType} />
          <input
            type="hidden"
            name="category_id"
            value={selectedCategory ? selectedCategory.id : ""}
          />

          {/* Type toggle */}
          <div>
            <span className={labelClass} id="tx-type-label">
              Type
            </span>
            <div
              role="radiogroup"
              aria-labelledby="tx-type-label"
              className="grid grid-cols-2 p-1 rounded-lg bg-sage-50 border border-sage-200"
            >
              {(["expense", "income"] as const).map((type) => {
                const active = txType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleTypeChange(type)}
                    className={`py-2 text-sm font-medium rounded-md transition-colors ${focusRing} ${
                      active
                        ? type === "expense"
                          ? "bg-red-500/15 text-red-700"
                          : "bg-emerald-500/15 text-emerald-700"
                        : "text-sage-600 hover:text-sage-800"
                    }`}
                  >
                    {type === "expense" ? "Expense" : "Income"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="tx-amount" className={labelClass}>
              Amount
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-sage-500">
                ₱
              </span>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                name="amount"
                placeholder="0.00"
                required
                className={`${inputClass} pl-7 tabular-nums`}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="tx-desc" className={labelClass}>
              Description
            </label>
            <input
              id="tx-desc"
              type="text"
              name="description"
              placeholder="e.g. Grocery store"
              required
              className={inputClass}
            />
          </div>

          {/* Category */}
          <div>
            <span className={labelClass}>Category</span>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-haspopup="dialog"
              className={`w-full rounded-lg bg-sage-50 border border-sage-300/80 hover:border-sage-400 px-3 py-2 text-sm text-left flex items-center justify-between transition-colors ${focusRing}`}
            >
              {selectedCategory && SelectedIcon ? (
                <span className="flex items-center gap-2.5 text-sage-900">
                  <span
                    className="h-6 w-6 rounded-md flex items-center justify-center text-white"
                    style={{
                      backgroundColor: selectedCategory.color || "#3b82f6",
                    }}
                  >
                    <SelectedIcon className="h-3.5 w-3.5" />
                  </span>
                  {selectedCategory.name}
                </span>
              ) : (
                <span className="text-sage-500 py-0.5">Choose a category</span>
              )}
              <ChevronRight className="h-4 w-4 text-sage-500" />
            </button>
          </div>

          {/* Date */}
          <div>
            <label htmlFor="tx-date" className={labelClass}>
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              name="transaction_date"
              defaultValue={today}
              required
              className={`${inputClass} [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100`}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className={`w-full bg-matcha-600 hover:bg-matcha-700 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 ${focusRing}`}
          >
            {isPending ? "Saving…" : "Save transaction"}
          </button>
        </form>
      </section>

      {/* Category dialog */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed -inset-16 z-[100] flex items-center justify-center bg-sage-900/35 p-20 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-dialog-title"
              className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-xl border border-sage-300 bg-surface/80 backdrop-blur-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-sage-200">
                <div>
                  <h3
                    id="category-dialog-title"
                    className="text-sm font-semibold text-sage-900"
                  >
                    Choose a category
                  </h3>
                  <p className="text-xs text-sage-600 mt-0.5">
                    Showing {txType === "expense" ? "expense" : "income"}{" "}
                    categories
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close"
                  autoFocus
                  className={`p-1.5 rounded-md text-sage-600 hover:text-sage-900 hover:bg-sage-200 transition-colors ${focusRing}`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {/* No category */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setIsModalOpen(false);
                  }}
                  aria-pressed={selectedCategory === null}
                  className={`flex flex-col items-center p-3 rounded-lg border text-center transition-colors ${focusRing} ${
                    selectedCategory === null
                      ? "bg-matcha-500/10 border-matcha-500 text-sage-900"
                      : "bg-sage-50 border-sage-200 hover:border-sage-400 text-sage-700"
                  }`}
                >
                  <span className="h-10 w-10 rounded-lg bg-sage-200 text-sage-600 flex items-center justify-center mb-2">
                    <Ban className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-medium leading-tight">
                    No category
                  </span>
                </button>

                {filteredCategories.map((cat) => {
                  const IconComponent = getCategoryIcon(cat.name);
                  const isSelected = selectedCategory?.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setIsModalOpen(false);
                      }}
                      aria-pressed={isSelected}
                      className={`flex flex-col items-center p-3 rounded-lg border text-center transition-colors ${focusRing} ${
                        isSelected
                          ? "bg-matcha-500/10 border-matcha-500 text-sage-900"
                          : "bg-sage-50 border-sage-200 hover:border-sage-400 text-sage-800"
                      }`}
                    >
                      <span
                        className="h-10 w-10 rounded-lg flex items-center justify-center mb-2 text-white"
                        style={{ backgroundColor: cat.color || "#3b82f6" }}
                      >
                        <IconComponent className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-medium leading-tight line-clamp-2">
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredCategories.length === 0 && (
                <p className="px-5 pb-5 text-sm text-sage-500 text-center">
                  No {txType} categories yet.
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
