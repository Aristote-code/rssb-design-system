"use client";

import { Button } from "@/registry/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

/* Recipe 3, short confirm: one question and two buttons on one line, the safe choice first. */
export function ShareDocuments({ onShare }: { onShare?: () => void }) {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="document">
          Share with employer
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Share 3 documents with your employer?"
        showClose={false}
        align="start"
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Not now
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button size="sm" onClick={onShare}>
                Share
              </Button>
            </PopoverClose>
          </>
        }
      />
    </Popover>
  );
}
