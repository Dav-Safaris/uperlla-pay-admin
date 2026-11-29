import { Form, Formik } from "formik";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as yup from "yup";

import { CursorPager } from "@/components/common/cursor-pager";
import {
  DataTable,
  EmptyRow,
  LoadingRows,
  Td,
  Th,
  Toolbar,
} from "@/components/common/data-table";
import { ALL, FilterSelect } from "@/components/common/filter-select";
import { FormSheet } from "@/components/common/form-sheet";
import { FormikInputField } from "@/components/common/formik-input-field";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/common/panel";
import { SearchInput } from "@/components/common/search-input";
import { SecretDialog } from "@/components/common/secret-dialog";
import { MerchantStatusPill } from "@/components/common/status-pill";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useCursorPages } from "@/hooks/use-cursor-pages";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useErrorToast } from "@/hooks/use-error-toast";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";
import { merchantStatusOptions } from "@/lib/labels";
import { merchantPath } from "@/routes/paths";
import { useAppSelector } from "@/store/hooks";
import {
  useCreateMerchantMutation,
  useListMerchantsQuery,
} from "@/store/requests/pay.requests";
import { selectCan } from "@/store/slices/auth.slice";
import type { IssuedKey, MerchantSummary } from "@/types/pay.types";

const PAGE_SIZE = 25;

const merchantSchema = yup.object({
  name: yup
    .string()
    .trim()
    .max(200, "Use 200 characters or fewer")
    .required("Enter the business name"),
});

export default function MerchantsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? ALL);
  const query = useDebouncedValue(search.trim());
  const pages = useCursorPages<string>();
  const { data, isLoading, isFetching, error } = useListMerchantsQuery({
    query,
    status: status === ALL ? undefined : status,
    starting_after: pages.cursor,
    limit: PAGE_SIZE,
  });
  useErrorToast(error, "Could not load merchants");
  const canManage = useAppSelector(selectCan("merchants.manage"));
  const [adding, setAdding] = useState(false);
  const [created, setCreated] = useState<{
    merchant: MerchantSummary;
    key: IssuedKey;
  } | null>(null);
  const [createMerchant] = useCreateMerchantMutation();
  const filtered = Boolean(query) || status !== ALL;

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Merchants"
        actions={
          canManage && (
            <Button size="sm" onClick={() => setAdding(true)}>
              <PlusIcon />
              Add merchant
            </Button>
          )
        }
      />
      <Panel>
        <PanelBody>
          <PanelHeader
            label={filtered ? "Matching merchants" : "All merchants"}
          />
          <Toolbar>
            <SearchInput
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                pages.reset();
              }}
              placeholder="Name or merchant id"
              aria-label="Search merchants"
            />
            <FilterSelect
              label="Status"
              value={status}
              onChange={(value) => {
                setStatus(value);
                pages.reset();
              }}
              allLabel="All statuses"
              options={merchantStatusOptions}
            />
          </Toolbar>
          <DataTable className={isFetching ? "opacity-70" : undefined}>
            <thead>
              <tr>
                <Th>Merchant</Th>
                <Th>Status</Th>
                <Th className="hidden sm:table-cell">Joined</Th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <LoadingRows columns={3} />}
              {data?.data.map((merchant) => (
                <tr
                  key={merchant.id}
                  className="cursor-pointer hover:bg-navy-50/40"
                  onClick={() => navigate(merchantPath(merchant.id))}
                >
                  <Td>
                    <p className="font-medium text-navy-900">{merchant.name}</p>
                    <code className="text-xs text-muted-foreground">
                      {merchant.id}
                    </code>
                  </Td>
                  <Td>
                    <MerchantStatusPill status={merchant.status} />
                  </Td>
                  <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                    {formatDate(merchant.created_at)}
                  </Td>
                </tr>
              ))}
              {!isLoading && data?.data.length === 0 && (
                <EmptyRow columns={3}>
                  {filtered ? "No merchants match." : "No merchants yet."}
                </EmptyRow>
              )}
            </tbody>
          </DataTable>
          <CursorPager
            page={pages.page}
            hasMore={Boolean(data?.has_more)}
            onNext={() => {
              const last = data?.data.at(-1);
              if (last) pages.next(last.id);
            }}
            onPrevious={pages.previous}
          />
        </PanelBody>
      </Panel>

      <FormSheet
        open={adding}
        onOpenChange={setAdding}
        title="Add merchant"
        description="They start under review with a test key. Approve them to issue live keys."
      >
        <Formik
          initialValues={{ name: "" }}
          validationSchema={merchantSchema}
          onSubmit={async (values) => {
            try {
              const result = await createMerchant({
                name: values.name.trim(),
              }).unwrap();
              setAdding(false);
              setCreated({ merchant: result.merchant, key: result.api_key });
            } catch (failure) {
              toast.error(failure, "Could not add the merchant");
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form noValidate>
              <FieldGroup>
                <FormikInputField name="name" label="Business name" />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner />}
                  Add merchant
                </Button>
              </FieldGroup>
            </Form>
          )}
        </Formik>
      </FormSheet>

      <SecretDialog
        open={Boolean(created)}
        onClose={() => {
          const id = created?.merchant.id;
          setCreated(null);
          if (id) navigate(merchantPath(id));
        }}
        title={`${created?.merchant.name ?? "Merchant"} added`}
        description="Send this test key to the merchant securely. It is shown only once."
        secrets={
          created
            ? [{ label: "Test secret key", value: created.key.secret }]
            : []
        }
      />
    </div>
  );
}
