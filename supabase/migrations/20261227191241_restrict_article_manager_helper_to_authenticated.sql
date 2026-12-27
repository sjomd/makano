-- Article-manager checks are only used by authenticated article-management policies.
-- Anonymous visitors use the published-article read policy and do not need this helper.
REVOKE EXECUTE ON FUNCTION public.is_article_manager() FROM anon;
