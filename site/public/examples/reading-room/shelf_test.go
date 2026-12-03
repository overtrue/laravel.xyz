package shelf

import "testing"

func TestByTopic(t *testing.T) {
	for _, tc := range []struct {
		topic string
		want  int
	}{{"", 3}, {"go", 2}, {"design", 1}, {"music", 0}} {
		t.Run("topic="+tc.topic, func(t *testing.T) {
			got := ByTopic(tc.topic)
			if got == nil || len(got) != tc.want {
				t.Fatalf("ByTopic(%q) = %#v, want a slice of length %d", tc.topic, got, tc.want)
			}
		})
	}
}

func TestFind(t *testing.T) {
	book, ok := Find("quiet-code")
	if !ok || book.Title != "Quiet Code" {
		t.Fatalf("unexpected lookup: %#v, found=%v", book, ok)
	}
	if _, ok := Find("missing"); ok {
		t.Fatal("unknown slug matched a book")
	}
}
