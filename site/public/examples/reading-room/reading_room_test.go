package feature_test

import (
	"strings"
	"testing"

	"app/tests"
)

func TestReadingRoom(t *testing.T) {
	client := tests.New(t)
	client.GetJSON("/api/books/quiet-code").AssertOK().AssertJSONPath("title", "Quiet Code")
	client.GetJSON("/api/books/missing").AssertNotFound()
	client.GetJSON("/api/books?topic=music").AssertOK().AssertExactJSON([]string{})
	client.PostJSON("/api/nominations/preview", map[string]string{}).AssertUnprocessable().AssertInvalid("title")
	client.PostJSON("/api/nominations/preview", map[string]string{"title": strings.Repeat("a", 80)}).AssertOK()
	client.PostJSON("/api/nominations/preview", map[string]string{"title": strings.Repeat("a", 81)}).AssertUnprocessable().AssertInvalid("title")
	client.PostJSON("/api/nominations/preview", map[string]string{"title": "First Light"}).
		AssertOK().AssertJSONPath("preview", "First Light")
	client.Get("/shelf?topic=go").AssertOK().AssertInertia("Shelf").AssertProp("topic", "go")
}
